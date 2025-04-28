const express = require('express');
const router = express.Router();
const { CarouselTestimonial } = require('../models');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const adminAuthMiddleware = require('../middleware/adminAuthMiddleware');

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

// MinIO configuration - reusing the same configuration as customizationRoutes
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
    const fileName = `carousel-testimonial-${uniqueId}-${path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9]/g, '')}${extension}`;
    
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

// Get all testimonials
router.get('/', async (req, res) => {
  try {
    const testimonials = await CarouselTestimonial.find({}).sort({ order: 1 });
    res.status(200).json(testimonials);
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get testimonial by ID
router.get('/:id', async (req, res) => {
  try {
    const testimonial = await CarouselTestimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ error: 'Testimonial not found' });
    }
    
    res.status(200).json(testimonial);
  } catch (error) {
    console.error('Error fetching testimonial:', error);
    res.status(500).json({ error: error.message });
  }
});

// Create new testimonial with image upload
router.post('/', adminAuthMiddleware, upload.fields([
  { name: 'backgroundImage', maxCount: 1 },
  { name: 'bottleImage', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, transitionEffect, order } = req.body;
    
    if (!title) {
      return res.status(400).json({ error: 'Title is required' });
    }
    
    // Check if files were uploaded
    if (!req.files || !req.files.backgroundImage || !req.files.bottleImage) {
      return res.status(400).json({ error: 'Both background image and bottle image are required' });
    }
    
    // Upload images to MinIO
    const backgroundImageUrl = await uploadToMinIO(req.files.backgroundImage[0]);
    const bottleImageUrl = await uploadToMinIO(req.files.bottleImage[0]);
    
    // Create new testimonial
    const testimonial = new CarouselTestimonial({
      title,
      backgroundImage: backgroundImageUrl,
      bottleImage: bottleImageUrl,
      transitionEffect: transitionEffect || 'fade',
      order: order || 0,
      active: true
    });
    
    await testimonial.save();
    
    res.status(201).json(testimonial);
  } catch (error) {
    console.error('Error creating testimonial:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update testimonial with image upload
router.put('/:id', adminAuthMiddleware, upload.fields([
  { name: 'backgroundImage', maxCount: 1 },
  { name: 'bottleImage', maxCount: 1 }
]), async (req, res) => {
  try {
    const { title, transitionEffect, order, active } = req.body;
    
    // Find existing testimonial
    const testimonial = await CarouselTestimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ error: 'Testimonial not found' });
    }
    
    // Update text fields
    if (title) testimonial.title = title;
    if (transitionEffect) testimonial.transitionEffect = transitionEffect;
    if (order !== undefined) testimonial.order = order;
    if (active !== undefined) testimonial.active = active === 'true' || active === true;
    
    // Update images if provided
    if (req.files) {
      if (req.files.backgroundImage) {
        const backgroundImageUrl = await uploadToMinIO(req.files.backgroundImage[0]);
        testimonial.backgroundImage = backgroundImageUrl;
      }
      
      if (req.files.bottleImage) {
        const bottleImageUrl = await uploadToMinIO(req.files.bottleImage[0]);
        testimonial.bottleImage = bottleImageUrl;
      }
    }
    
    // Save updated testimonial
    testimonial.updatedAt = Date.now();
    await testimonial.save();
    
    res.status(200).json(testimonial);
  } catch (error) {
    console.error('Error updating testimonial:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update testimonial order
router.patch('/reorder', adminAuthMiddleware, async (req, res) => {
  try {
    const { orders } = req.body;
    
    if (!orders || !Array.isArray(orders)) {
      return res.status(400).json({ error: 'Orders array is required' });
    }
    
    // Update each testimonial's order
    for (const item of orders) {
      await CarouselTestimonial.findByIdAndUpdate(item.id, { order: item.order });
    }
    
    // Get updated testimonials
    const testimonials = await CarouselTestimonial.find({}).sort({ order: 1 });
    
    res.status(200).json(testimonials);
  } catch (error) {
    console.error('Error reordering testimonials:', error);
    res.status(500).json({ error: error.message });
  }
});

// Delete testimonial
router.delete('/:id', adminAuthMiddleware, async (req, res) => {
  try {
    const testimonial = await CarouselTestimonial.findByIdAndDelete(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ error: 'Testimonial not found' });
    }
    
    res.status(200).json({ message: 'Testimonial deleted successfully' });
  } catch (error) {
    console.error('Error deleting testimonial:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router; 