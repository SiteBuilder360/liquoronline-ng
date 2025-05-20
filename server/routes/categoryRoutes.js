const express = require('express');
const router = express.Router();
const { PopularCategory } = require('../models');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { authenticateAdmin } = require('../middleware/auth');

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

const upload = multer({ 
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
    const fileName = `popular-category-${uniqueId}-${path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9]/g, '')}${extension}`;
    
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

// Helper function to extract key from S3 URL
function getKeyFromUrl(url) {
  if (!url) return null;
  try {
    // URL format: https://endpoint/bucket/key
    const parts = url.split('/');
    return parts[parts.length - 1]; // Extract the key (last part of URL)
  } catch (error) {
    console.error('Error extracting key from URL:', error);
    return null;
  }
}

// Delete image from S3
async function deleteFromS3(url) {
  try {
    if (!url) return;
    
    const bucket = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';
    const key = getKeyFromUrl(url);
    
    if (!key) {
      console.error('Could not extract key from URL:', url);
      return;
    }
    
    const params = {
      Bucket: bucket,
      Key: key
    };
    
    const deleteCommand = new DeleteObjectCommand(params);
    await s3Client.send(deleteCommand);
    
    console.log(`Deleted image from S3: ${key}`);
  } catch (error) {
    console.error('Error deleting image from S3:', error);
    // Don't throw the error, just log it
  }
}

// Get all popular categories
router.get('/', async (req, res) => {
  try {
    const categories = await PopularCategory.find({}).sort({ order: 1 });
    res.status(200).json(categories);
  } catch (error) {
    console.error('Error fetching popular categories:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get category by ID
router.get('/:id', async (req, res) => {
  try {
    const category = await PopularCategory.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    res.status(200).json(category);
  } catch (error) {
    console.error('Error fetching category:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new category with image upload
router.post('/', authenticateAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, link, order } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }
    
    // Check if image was uploaded
    if (!req.file) {
      return res.status(400).json({ error: 'Image is required' });
    }
    
    // Upload image to MinIO
    const imageUrl = await uploadToMinIO(req.file);
    
    // Create new category
    const category = new PopularCategory({
      name,
      image: imageUrl,
      link: link || '/shop',
      order: order || 0,
      active: true
    });
    
    await category.save();
    
    res.status(201).json(category);
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update category with image upload
router.put('/:id', authenticateAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, link, order, active, isImageDeleted } = req.body;
    
    // Find existing category
    const category = await PopularCategory.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    // Update text fields
    if (name) category.name = name;
    if (link) category.link = link;
    if (order !== undefined) category.order = order;
    if (active !== undefined) category.active = active === 'true' || active === true;
    
    // Store old image URL in case we need to delete it
    const oldImageUrl = category.image;
    
    // Check if image is being deleted (no new image uploaded, but isImageDeleted flag is set)
    if (isImageDeleted === 'true' && !req.file) {
      console.log('Deleting image without replacement');
      // Remove the image reference from the category
      category.image = '';
      
      // Save the category without an image
      category.updatedAt = Date.now();
      await category.save();
      
      // Delete the old image from S3
      if (oldImageUrl) {
        await deleteFromS3(oldImageUrl);
      }
      
      return res.status(200).json(category);
    }
    
    // Update image if provided
    if (req.file) {
      // Upload new image
      const imageUrl = await uploadToMinIO(req.file);
      category.image = imageUrl;
      
      // Save updated category
      category.updatedAt = Date.now();
      await category.save();
      
      // Delete old image from S3 if it exists
      if (oldImageUrl) {
        await deleteFromS3(oldImageUrl);
      }
    } else {
      // Save updated category without changing the image
      category.updatedAt = Date.now();
      await category.save();
    }
    
    res.status(200).json(category);
  } catch (error) {
    console.error('Error updating category:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update category order
router.patch('/reorder', authenticateAdmin, async (req, res) => {
  try {
    const { orders } = req.body;
    
    if (!orders || !Array.isArray(orders)) {
      return res.status(400).json({ error: 'Orders array is required' });
    }
    
    // Update each category's order
    for (const item of orders) {
      await PopularCategory.findByIdAndUpdate(item.id, { order: item.order });
    }
    
    // Get updated categories
    const categories = await PopularCategory.find({}).sort({ order: 1 });
    
    res.status(200).json(categories);
  } catch (error) {
    console.error('Error reordering categories:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete category
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    // Find the category first to get the image URL
    const category = await PopularCategory.findById(req.params.id);
    
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }
    
    // Delete the category from the database
    await PopularCategory.findByIdAndDelete(req.params.id);
    
    // Delete the associated image from S3
    if (category.image) {
      await deleteFromS3(category.image);
    }
    
    res.status(200).json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error('Error deleting category:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 