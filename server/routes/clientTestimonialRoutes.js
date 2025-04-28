const express = require('express');
const router = express.Router();
const ClientTestimonial = require('../models/ClientTestimonial');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const { authenticateAdmin } = require('../middleware/auth');

// Configure multer for temporary storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const tempDir = path.join(__dirname, '../temp_uploads');
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    cb(null, tempDir);
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'), false);
    }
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
    const fileName = `client-testimonial-${uniqueId}-${path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9]/g, '')}${extension}`;
    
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
    const testimonials = await ClientTestimonial.find({})
      .sort({ order: 1, createdAt: -1 });
    res.json(testimonials);
  } catch (error) {
    console.error('Error fetching testimonials:', error);
    res.status(500).json({ message: 'Failed to fetch testimonials', error: error.message });
  }
});

// Get active testimonials
router.get('/active', async (req, res) => {
  try {
    const testimonials = await ClientTestimonial.find({ active: true })
      .sort({ order: 1, createdAt: -1 });
    res.json(testimonials);
  } catch (error) {
    console.error('Error fetching active testimonials:', error);
    res.status(500).json({ message: 'Failed to fetch active testimonials', error: error.message });
  }
});

// Get a single testimonial by ID
router.get('/:id', async (req, res) => {
  try {
    const testimonial = await ClientTestimonial.findById(req.params.id);
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    res.json(testimonial);
  } catch (error) {
    console.error('Error fetching testimonial:', error);
    res.status(500).json({ message: 'Failed to fetch testimonial', error: error.message });
  }
});

// Create a new testimonial
router.post('/', authenticateAdmin, upload.single('image'), async (req, res) => {
  try {
    let testimonialData = {};
    
    // Parse JSON content if provided as string
    if (req.body.content && typeof req.body.content === 'string') {
      testimonialData = JSON.parse(req.body.content);
    } else {
      testimonialData = req.body;
    }
    
    // If image file is provided, upload to MinIO
    if (req.file) {
      const imageUrl = await uploadToMinIO(req.file);
      testimonialData.image = imageUrl;
    }
    
    const newTestimonial = new ClientTestimonial(testimonialData);
    const savedTestimonial = await newTestimonial.save();
    
    res.status(201).json(savedTestimonial);
  } catch (error) {
    console.error('Error creating testimonial:', error);
    res.status(500).json({ message: 'Failed to create testimonial', error: error.message });
  }
});

// Update a testimonial
router.put('/:id', authenticateAdmin, upload.single('image'), async (req, res) => {
  try {
    let testimonialData = {};
    
    // Parse JSON content if provided as string
    if (req.body.content && typeof req.body.content === 'string') {
      testimonialData = JSON.parse(req.body.content);
    } else {
      testimonialData = req.body;
    }
    
    // If image file is provided, upload to MinIO
    if (req.file) {
      const imageUrl = await uploadToMinIO(req.file);
      testimonialData.image = imageUrl;
    }
    
    const updatedTestimonial = await ClientTestimonial.findByIdAndUpdate(
      req.params.id,
      { $set: testimonialData },
      { new: true, runValidators: true }
    );
    
    if (!updatedTestimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    res.json(updatedTestimonial);
  } catch (error) {
    console.error('Error updating testimonial:', error);
    res.status(500).json({ message: 'Failed to update testimonial', error: error.message });
  }
});

// Delete a testimonial
router.delete('/:id', authenticateAdmin, async (req, res) => {
  try {
    const deletedTestimonial = await ClientTestimonial.findByIdAndDelete(req.params.id);
    
    if (!deletedTestimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    res.json({ message: 'Testimonial deleted successfully' });
  } catch (error) {
    console.error('Error deleting testimonial:', error);
    res.status(500).json({ message: 'Failed to delete testimonial', error: error.message });
  }
});

// Update testimonial order
router.put('/order/:id', authenticateAdmin, async (req, res) => {
  try {
    const { order } = req.body;
    
    if (order === undefined || order === null) {
      return res.status(400).json({ message: 'Order value is required' });
    }
    
    const updatedTestimonial = await ClientTestimonial.findByIdAndUpdate(
      req.params.id,
      { $set: { order } },
      { new: true, runValidators: true }
    );
    
    if (!updatedTestimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    res.json(updatedTestimonial);
  } catch (error) {
    console.error('Error updating testimonial order:', error);
    res.status(500).json({ message: 'Failed to update testimonial order', error: error.message });
  }
});

// Toggle testimonial active status
router.put('/toggle/:id', authenticateAdmin, async (req, res) => {
  try {
    const testimonial = await ClientTestimonial.findById(req.params.id);
    
    if (!testimonial) {
      return res.status(404).json({ message: 'Testimonial not found' });
    }
    
    testimonial.active = !testimonial.active;
    const updatedTestimonial = await testimonial.save();
    
    res.json(updatedTestimonial);
  } catch (error) {
    console.error('Error toggling testimonial status:', error);
    res.status(500).json({ message: 'Failed to toggle testimonial status', error: error.message });
  }
});

// Add endpoint for reordering multiple testimonials
router.patch('/reorder', authenticateAdmin, async (req, res) => {
  try {
    const { orders } = req.body;
    
    if (!orders || !Array.isArray(orders)) {
      return res.status(400).json({ message: 'Orders array is required' });
    }
    
    // Update each testimonial's order
    for (const item of orders) {
      await ClientTestimonial.findByIdAndUpdate(item.id, { order: item.order });
    }
    
    // Get updated testimonials
    const testimonials = await ClientTestimonial.find({}).sort({ order: 1 });
    
    res.json(testimonials);
  } catch (error) {
    console.error('Error reordering testimonials:', error);
    res.status(500).json({ message: 'Failed to reorder testimonials', error: error.message });
  }
});

module.exports = router; 