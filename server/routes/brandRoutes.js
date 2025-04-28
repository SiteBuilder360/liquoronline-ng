const express = require('express');
const router = express.Router();
const Brand = require('../models/Brand');
const multer = require('multer');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const { authenticateAdmin } = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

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

// Upload file to MinIO
const uploadToMinIO = async (file) => {
  try {
    const bucket = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';
    
    // Generate a unique file name
    const uniqueId = Date.now();
    const extension = path.extname(file.originalname);
    const fileName = `brand-${uniqueId}-${path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9]/g, '')}${extension}`;
    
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
};

// Get all brands
router.get('/', async (req, res) => {
  try {
    const brands = await Brand.find().sort({ order: 1 });
    res.json(brands);
  } catch (error) {
    console.error('Error fetching brands:', error);
    res.status(500).json({ message: 'Failed to fetch brands', error: error.message });
  }
});

// Get only active brands
router.get('/active', async (req, res) => {
  try {
    const brands = await Brand.find({ active: true }).sort({ order: 1 });
    res.json(brands);
  } catch (error) {
    console.error('Error fetching active brands:', error);
    res.status(500).json({ message: 'Failed to fetch active brands', error: error.message });
  }
});

// Get a single brand by ID
router.get('/:id', async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }
    res.json(brand);
  } catch (error) {
    console.error('Error fetching brand:', error);
    res.status(500).json({ message: 'Failed to fetch brand', error: error.message });
  }
});

// Create a new brand (Admin only)
router.post('/', authenticateAdmin, isAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Brand image is required' });
    }
    
    const imageUrl = await uploadToMinIO(req.file);
    const { name, link, order, active } = req.body;
    
    // Create the brand with active set to true by default
    const brand = new Brand({
      name,
      image: imageUrl,
      link: link || '/shop',
      order: order || 0,
      active: active !== undefined ? (active === 'true' || active === true) : true, // Set active to true by default
    });
    
    console.log(`Creating new brand '${name}' with active status: ${brand.active}`);
    
    await brand.save();
    res.status(201).json(brand);
  } catch (error) {
    console.error('Error creating brand:', error);
    res.status(500).json({ message: 'Failed to create brand', error: error.message });
  }
});

// Update a brand (Admin only)
router.put('/:id', authenticateAdmin, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }
    
    const { name, link, order, active } = req.body;
    
    if (req.file) {
      brand.image = await uploadToMinIO(req.file);
    }
    
    if (name) brand.name = name;
    if (link) brand.link = link;
    if (order !== undefined) brand.order = order;
    if (active !== undefined) brand.active = active === 'true' || active === true;
    
    await brand.save();
    res.json(brand);
  } catch (error) {
    console.error('Error updating brand:', error);
    res.status(500).json({ message: 'Failed to update brand', error: error.message });
  }
});

// Delete a brand (Admin only)
router.delete('/:id', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }
    
    await Brand.findByIdAndDelete(req.params.id);
    res.json({ message: 'Brand deleted successfully' });
  } catch (error) {
    console.error('Error deleting brand:', error);
    res.status(500).json({ message: 'Failed to delete brand', error: error.message });
  }
});

// Reorder brands (Admin only)
router.patch('/reorder', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const { orders } = req.body;
    
    if (!orders || !Array.isArray(orders)) {
      return res.status(400).json({ message: 'Invalid request format. Expected an array of orders.' });
    }
    
    // Process each order update
    const updatePromises = orders.map(order => {
      return Brand.findByIdAndUpdate(
        order.id, 
        { order: order.order },
        { new: true }
      );
    });
    
    // Execute all updates
    const updatedBrands = await Promise.all(updatePromises);
    
    res.json({ 
      message: 'Brand order updated successfully',
      brands: updatedBrands
    });
  } catch (error) {
    console.error('Error reordering brands:', error);
    res.status(500).json({ message: 'Failed to reorder brands', error: error.message });
  }
});

// Toggle brand active status (Admin only)
router.put('/toggle/:id', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id);
    if (!brand) {
      return res.status(404).json({ message: 'Brand not found' });
    }
    
    // Toggle the active status
    brand.active = !brand.active;
    await brand.save();
    
    res.json(brand);
  } catch (error) {
    console.error('Error toggling brand status:', error);
    res.status(500).json({ message: 'Failed to toggle brand status', error: error.message });
  }
});

module.exports = router; 