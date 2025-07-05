const express = require('express');
const router = express.Router();
const { SiteCustomization } = require('../models');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const mongoose = require('mongoose');

// Configure temporary storage for multer
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const tempDir = path.join(__dirname, '../temp');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    cb(null, tempDir);
  },
  filename: function(req, file, cb) {
    const uniqueName = `${Date.now()}-${file.originalname.replace(/[^a-zA-Z0-9.]/g, '')}`;
    cb(null, uniqueName);
  }
});

// Configure multer to handle both single image uploads and panel image uploads
const uploadMiddleware = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB max file size
  }
});

// MinIO configuration
const minioServer = process.env.MINIO_SERVER || 'us-east1.s3.hosting360.ca';
const minioEndpoint = minioServer.startsWith('http') ? minioServer : `https://${minioServer}`;

const s3Client = new S3Client({
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY || 'liquoronline-ng',
    secretAccessKey: process.env.MINIO_ACCESS_SECRET || 'pX6Q9oBI7bsYLikGdyeqnzkSfjk8h5EEU21y9GGb'
  },
  endpoint: minioEndpoint,
  forcePathStyle: true,
  region: 'us-east1',
  logger: console
});

// Upload image to MinIO
async function uploadToMinIO(file) {
  try {
    const bucket = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';
    
    // Generate a unique file name
    const uniqueId = Date.now();
    const extension = path.extname(file.originalname);
    const fileName = `customization-${uniqueId}-${path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9]/g, '')}${extension}`;
    
    // Read the file
    const fileContent = fs.readFileSync(file.path);
    
    // Upload to S3
    const params = {
      Bucket: bucket,
      Key: fileName,
      Body: fileContent,
      ContentType: file.mimetype,
    };
    
    const putObjectCommand = new PutObjectCommand(params);
    await s3Client.send(putObjectCommand);
    
    // Construct the URL
    const publicUrl = `${minioEndpoint}/${bucket}/${fileName}`;
    
    // Delete the temporary file
    fs.unlinkSync(file.path);
    
    return publicUrl;
  } catch (error) {
    console.error('Error uploading to MinIO:', error);
    throw new Error(`Failed to upload to MinIO: ${error.message}`);
  }
}

// Get all customizations
router.get('/', async (req, res) => {
  try {
    const customizations = await SiteCustomization.find();
    
    // Include image size requirements in the content for each customization
    const customizationsWithImageSizeRequirements = customizations.map(customization => ({
      ...customization.toObject(),
      content: {
        ...customization.content,
        imageSizeRequirements: customization.imageSizeRequirements
      }
    }));
    
    res.status(200).json(customizationsWithImageSizeRequirements);
  } catch (error) {
    console.error('Error fetching customizations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get customization by section
router.get('/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const customization = await SiteCustomization.findOne({ section });
    
    if (!customization) {
      return res.status(404).json({ error: 'Customization not found' });
    }
    
    // Include image size requirements in the content
    const responseData = {
      ...customization.toObject(),
      content: {
        ...customization.content,
        imageSizeRequirements: customization.imageSizeRequirements
      }
    };
    
    res.status(200).json(responseData);
  } catch (error) {
    console.error('Error fetching customization:', error);
    res.status(500).json({ error: error.message });
  }
});

// Use different middleware based on the section parameter
router.post('/:section', (req, res, next) => {
  const { section } = req.params;
  
  if (section === 'feature_panels') {
    // For feature panels, handle multiple files with specific field names
    const upload = uploadMiddleware.fields([
      { name: 'panel1_image', maxCount: 1 },
      { name: 'panel2_image', maxCount: 1 },
      { name: 'panel3_image', maxCount: 1 }
    ]);
    
    upload(req, res, (err) => {
      if (err) {
        console.error('Multer error:', err);
        return res.status(400).json({ error: `File upload error: ${err.message}` });
      }
      next();
    });
  } else {
    // For other sections, use the simple single file upload
    const upload = uploadMiddleware.single('image');
    upload(req, res, (err) => {
      if (err) {
        console.error('Multer error:', err);
        return res.status(400).json({ error: `File upload error: ${err.message}` });
      }
      next();
    });
  }
}, async (req, res) => {
  try {
    const { section } = req.params;
    const { content, imageSizeRequirements } = req.body;

    console.log('Received update request for section:', section);
    console.log('Content received:', content);
    console.log('Image size requirements received:', imageSizeRequirements);
    
    // Define allowed customization sections
    const allowedSections = ['logo', 'email_logo', 'header', 'vintage_collections', 'fine_wines', 'special_deal', 'testimonial_background', 'feature_panels', 'newsletter', 'contact_details', 'product_image_settings'];
    if (!allowedSections.includes(section)) {
      return res.status(400).json({ 
        error: `Invalid section. Must be one of: ${allowedSections.join(', ')}` 
      });
    }
    
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    let parsedContent;
    try {
      parsedContent = typeof content === 'string' ? JSON.parse(content) : content;
      console.log('Parsed content:', parsedContent);
      
      // For header section, ensure all required fields are present
      if (section === 'header') {
        if (!parsedContent.leftContent) {
          console.warn('Missing leftContent in header update');
        }
        if (!parsedContent.rightTextBefore) {
          console.warn('Missing rightTextBefore in header update');
        }
        if (!parsedContent.rightLinkText) {
          console.warn('Missing rightLinkText in header update');
        }
        if (!parsedContent.rightLinkURL) {
          console.warn('Missing rightLinkURL in header update');
        }
      }
    } catch (error) {
      console.error('Error parsing content JSON:', error);
      return res.status(400).json({ error: 'Invalid content format. Must be valid JSON.' });
    }

    // If this is a feature panels section with file uploads
    if (section === 'feature_panels' && req.files) {
      try {
        // Handle panel1_image
        if (req.files['panel1_image'] && req.files['panel1_image'][0]) {
          const file = req.files['panel1_image'][0];
          console.log('Panel 1 file uploaded:', file.originalname);
          
          const imageUrl = await uploadToMinIO(file);
          if (!parsedContent.panel1) {
            parsedContent.panel1 = {};
          }
          parsedContent.panel1.imageUrl = imageUrl;
          console.log('Panel 1 image uploaded to MinIO, URL:', imageUrl);
        }
        
        // Handle panel2_image
        if (req.files['panel2_image'] && req.files['panel2_image'][0]) {
          const file = req.files['panel2_image'][0];
          console.log('Panel 2 file uploaded:', file.originalname);
          
          const imageUrl = await uploadToMinIO(file);
          if (!parsedContent.panel2) {
            parsedContent.panel2 = {};
          }
          parsedContent.panel2.imageUrl = imageUrl;
          console.log('Panel 2 image uploaded to MinIO, URL:', imageUrl);
        }
        
        // Handle panel3_image
        if (req.files['panel3_image'] && req.files['panel3_image'][0]) {
          const file = req.files['panel3_image'][0];
          console.log('Panel 3 file uploaded:', file.originalname);
          
          const imageUrl = await uploadToMinIO(file);
          if (!parsedContent.panel3) {
            parsedContent.panel3 = {};
          }
          parsedContent.panel3.imageUrl = imageUrl;
          console.log('Panel 3 image uploaded to MinIO, URL:', imageUrl);
        }
      } catch (uploadError) {
        console.error('Error uploading feature panel images:', uploadError);
        return res.status(500).json({ error: `Failed to upload image: ${uploadError.message}` });
      }
    } 
    // If this is a regular section with a single image upload
    else if (req.file) {
      try {
        const imageUrl = await uploadToMinIO(req.file);
        parsedContent.imageUrl = imageUrl;
        console.log('Image uploaded to MinIO, URL:', imageUrl);
      } catch (uploadError) {
        console.error('Error uploading image:', uploadError);
        return res.status(500).json({ error: `Failed to upload image: ${uploadError.message}` });
      }
    }
    
    try {
      // First check if this section already exists
      let customization = await SiteCustomization.findOne({ section });
      
      if (customization) {
        // Update existing customization
        customization.content = parsedContent;
        customization.active = true;
        
        // Handle image size requirements if provided
        if (imageSizeRequirements) {
          let parsedImageSizeRequirements;
          try {
            parsedImageSizeRequirements = typeof imageSizeRequirements === 'string' ? JSON.parse(imageSizeRequirements) : imageSizeRequirements;
            customization.imageSizeRequirements = parsedImageSizeRequirements;
            console.log('Updated image size requirements:', JSON.stringify(parsedImageSizeRequirements));
          } catch (error) {
            console.error('Error parsing image size requirements JSON:', error);
          }
        }
        
        // Debug: print what's being saved
        console.log('About to save customization with content:', JSON.stringify(customization.content));
        
        // Use set method directly to ensure content is properly set
        customization.set('content', parsedContent);
        
        await customization.save();
        console.log('Updated existing customization for section:', section);
        console.log('Updated content is now:', JSON.stringify(customization.content));
      } else {
        // Try to create new customization
        try {
          customization = new SiteCustomization({
            section,
            content: parsedContent,
            active: true
          });
          
          // Handle image size requirements if provided
          if (imageSizeRequirements) {
            let parsedImageSizeRequirements;
            try {
              parsedImageSizeRequirements = typeof imageSizeRequirements === 'string' ? JSON.parse(imageSizeRequirements) : imageSizeRequirements;
              customization.imageSizeRequirements = parsedImageSizeRequirements;
              console.log('Created with image size requirements:', JSON.stringify(parsedImageSizeRequirements));
            } catch (error) {
              console.error('Error parsing image size requirements JSON:', error);
            }
          }
          
          // Debug: print what's being created
          console.log('About to create customization with content:', JSON.stringify(customization.content));
          
          // Use set method to ensure content is properly set
          customization.set('content', parsedContent);
          
          await customization.save();
          console.log('Created new customization for section:', section);
          console.log('Created content is:', JSON.stringify(customization.content));
        } catch (saveError) {
          // If we get a duplicate key error, try to find the problematic record and fix it
          if (saveError.name === 'MongoServerError' && saveError.code === 11000) {
            console.error('Encountered duplicate key error. Attempting to fix...');
            
            // Try to locate records with null keys and fix them
            try {
              // Using the MongoDB driver directly to find records with null keys
              const db = mongoose.connection.db;
              const collection = db.collection('sitecustomizations');
              
              // Find all records where key is null
              const nullKeyRecords = await collection.find({ key: null }).toArray();
              console.log(`Found ${nullKeyRecords.length} records with null keys`);
              
              // Delete or update these records
              if (nullKeyRecords.length > 0) {
                for (const record of nullKeyRecords) {
                  // If it's a record for our current section, just update it
                  if (record.section === section) {
                    console.log('Updating existing record with null key for section:', section);
                    await collection.updateOne(
                      { _id: record._id },
                      { 
                        $set: { 
                          content: parsedContent,
                          active: true,
                          updatedAt: new Date()
                        },
                        $unset: { key: "" }  // Remove the null key field
                      }
                    );
                    
                    // Log the update
                    console.log('Updated record using direct MongoDB command with content:', JSON.stringify(parsedContent));
                    
                    // Refetch the updated record
                    customization = await SiteCustomization.findOne({ section });
                    console.log('Refetched content after direct update:', customization ? JSON.stringify(customization.content) : 'Not found');
                  } else {
                    // For other sections, just remove the null key
                    console.log('Removing null key from record for section:', record.section);
                    await collection.updateOne(
                      { _id: record._id },
                      { $unset: { key: "" } }
                    );
                  }
                }
              } else {
                // If we didn't find any null key records, try a more aggressive approach
                // This is a last resort - create a new record with a different _id
                console.log('No null key records found. Trying alternative approach...');
                
                // Delete any existing documents for this section (might be corrupted)
                await collection.deleteMany({ section: section });
                
                // Create a completely new document
                customization = new SiteCustomization({
                  section,
                  content: parsedContent,
                  active: true
                });
                
                // Handle image size requirements if provided
                if (imageSizeRequirements) {
                  let parsedImageSizeRequirements;
                  try {
                    parsedImageSizeRequirements = typeof imageSizeRequirements === 'string' ? JSON.parse(imageSizeRequirements) : imageSizeRequirements;
                    customization.imageSizeRequirements = parsedImageSizeRequirements;
                    console.log('Created after cleanup with image size requirements:', JSON.stringify(parsedImageSizeRequirements));
                  } catch (error) {
                    console.error('Error parsing image size requirements JSON after cleanup:', error);
                  }
                }
                
                // Debug: print what's being created in cleanup
                console.log('About to create customization after cleanup with content:', JSON.stringify(parsedContent));
                
                // Use set method to ensure content is properly set
                customization.set('content', parsedContent);
                
                await customization.save();
                console.log('Created new customization after cleanup for section:', section);
                console.log('Created content after cleanup is:', JSON.stringify(customization.content));
              }
            } catch (fixError) {
              console.error('Failed to fix database issue:', fixError);
              return res.status(500).json({ 
                error: `Database error: Unable to resolve the duplicate key issue. ${fixError.message}`,
                details: fixError.toString()
              });
            }
          } else {
            // Rethrow if it's not a duplicate key error
            throw saveError;
          }
        }
      }
      
      console.log('Customization saved successfully:', customization);
      
      // Make a fresh fetch to verify what's in the database
      const verifiedCustomization = await SiteCustomization.findOne({ section });
      if (verifiedCustomization && verifiedCustomization.content) {
        console.log('Verified content in database:', JSON.stringify(verifiedCustomization.content));
      } else {
        console.warn('Could not verify content in database - customization or content may be missing!');
      }
      
      res.status(200).json(customization);
    } catch (dbError) {
      console.error('Database error saving customization:', dbError);
      
      // Provide a more descriptive error message
      if (dbError.name === 'MongoServerError' && dbError.code === 11000) {
        return res.status(400).json({ 
          error: 'Duplicate key error. This section already exists in the database.',
          details: dbError.toString()
        });
      }
      
      res.status(500).json({ 
        error: `Failed to save customization: ${dbError.message}`,
        details: dbError.toString()
      });
    }
  } catch (error) {
    console.error('Error updating customization:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete customization
router.delete('/:section', async (req, res) => {
  try {
    const { section } = req.params;
    
    const result = await SiteCustomization.findOneAndDelete({ section });
    
    if (!result) {
      return res.status(404).json({ error: 'Customization not found' });
    }
    
    res.status(200).json({ message: 'Customization deleted successfully' });
  } catch (error) {
    console.error('Error deleting customization:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 