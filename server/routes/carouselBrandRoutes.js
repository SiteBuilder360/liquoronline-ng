const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const CarouselBrand = require('../models/CarouselBrand');
const { authenticateAdmin } = require('../middleware/auth');
const isAdmin = require('../middleware/isAdmin');

// Import MinIO utils
const { uploadToS3, deleteFromS3 } = require('../utils/minioClient');

// Configure multer storage for temporary files
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    const tempDir = path.join(__dirname, '../temp_uploads');
    
    // Create directory if it doesn't exist
    if (!fs.existsSync(tempDir)) {
      fs.mkdirSync(tempDir, { recursive: true });
    }
    
    cb(null, tempDir);
  },
  filename: function(req, file, cb) {
    // Generate unique filename
    const uniqueFilename = `temp-brand-${Date.now()}-${file.originalname.replace(/\s+/g, '')}`;
    cb(null, uniqueFilename);
  }
});

// Set up file filter
const fileFilter = (req, file, cb) => {
  // Accept images only
  if (!file.originalname.match(/\.(jpg|jpeg|png|gif|webp)$/)) {
    return cb(new Error('Only image files are allowed!'), false);
  }
  cb(null, true);
};

// Setup upload middleware
const upload = multer({ 
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB
  }
});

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

// Get all carousel brands (Admin and Public)
router.get('/', async (req, res) => {
  try {
    const carouselBrands = await CarouselBrand.find().sort({ order: 1 });
    res.json(carouselBrands);
  } catch (error) {
    console.error('Error fetching carousel brands:', error);
    res.status(500).json({ message: 'Failed to fetch carousel brands', error: error.message });
  }
});

// Get only active carousel brands (Public)
router.get('/active', async (req, res) => {
  try {
    const carouselBrands = await CarouselBrand.find({ active: true }).sort({ order: 1 });
    res.json(carouselBrands);
  } catch (error) {
    console.error('Error fetching active carousel brands:', error);
    res.status(500).json({ message: 'Failed to fetch active carousel brands', error: error.message });
  }
});

// Create new carousel brand (Admin only)
router.post('/', authenticateAdmin, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { name, order, active } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Brand name is required' });
    }
    
    if (!req.file) {
      return res.status(400).json({ message: 'Brand image is required' });
    }
    
    // Upload image to MinIO S3
    const fileData = fs.readFileSync(req.file.path);
    const fileExt = path.extname(req.file.originalname).toLowerCase();
    const s3Filename = `brand-${Date.now()}-${path.basename(req.file.originalname, fileExt).replace(/[^a-zA-Z0-9]/g, '')}${fileExt}`;
    
    // Upload to S3
    const s3Upload = await uploadToS3(fileData, s3Filename, 'image/' + fileExt.substring(1));
    
    // Remove temp file
    try {
      fs.unlinkSync(req.file.path);
    } catch (unlinkError) {
      console.error('Error removing temp file:', unlinkError);
      // Continue even if temp file removal fails
    }
    
    // Create new carousel brand with S3 URL
    const newCarouselBrand = new CarouselBrand({
      name,
      image: s3Upload.url,
      order: order !== undefined ? Number(order) : await CarouselBrand.countDocuments(),
      active: active === 'true' || active === true
    });
    
    await newCarouselBrand.save();
    
    res.status(201).json(newCarouselBrand);
  } catch (error) {
    console.error('Error creating carousel brand:', error);
    res.status(500).json({ message: 'Failed to create carousel brand', error: error.message });
  }
});

// Update carousel brand (Admin only)
router.put('/:id', authenticateAdmin, isAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { name, order, active } = req.body;
    
    // Find the carousel brand
    const carouselBrand = await CarouselBrand.findById(id);
    
    if (!carouselBrand) {
      return res.status(404).json({ message: 'Carousel brand not found' });
    }
    
    // Update fields
    if (name) carouselBrand.name = name;
    if (order !== undefined) carouselBrand.order = Number(order);
    if (active !== undefined) carouselBrand.active = active === 'true' || active === true;
    
    // Update image if provided
    if (req.file) {
      // Delete old image if exists
      if (carouselBrand.image) {
        const key = getKeyFromUrl(carouselBrand.image);
        if (key) {
          try {
            await deleteFromS3(key);
            console.log(`Deleted old image from S3: ${key}`);
          } catch (deleteError) {
            console.error('Error deleting old image:', deleteError);
            // Continue with the update even if delete fails
          }
        }
      }
      
      // Upload new image to MinIO S3
      const fileData = fs.readFileSync(req.file.path);
      const fileExt = path.extname(req.file.originalname).toLowerCase();
      const s3Filename = `brand-${Date.now()}-${path.basename(req.file.originalname, fileExt).replace(/[^a-zA-Z0-9]/g, '')}${fileExt}`;
      
      // Upload to S3
      const s3Upload = await uploadToS3(fileData, s3Filename, 'image/' + fileExt.substring(1));
      
      // Remove temp file
      try {
        fs.unlinkSync(req.file.path);
      } catch (unlinkError) {
        console.error('Error removing temp file:', unlinkError);
        // Continue even if temp file removal fails
      }
      
      // Update image URL with S3 URL
      carouselBrand.image = s3Upload.url;
    }
    
    await carouselBrand.save();
    
    res.json(carouselBrand);
  } catch (error) {
    console.error('Error updating carousel brand:', error);
    res.status(500).json({ message: 'Failed to update carousel brand', error: error.message });
  }
});

// Delete carousel brand (Admin only)
router.delete('/:id', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the carousel brand
    const carouselBrand = await CarouselBrand.findById(id);
    
    if (!carouselBrand) {
      return res.status(404).json({ message: 'Carousel brand not found' });
    }
    
    // Delete image from S3 if exists
    if (carouselBrand.image) {
      const key = getKeyFromUrl(carouselBrand.image);
      if (key) {
        try {
          await deleteFromS3(key);
          console.log(`Deleted image from S3: ${key}`);
        } catch (deleteError) {
          console.error('Error deleting image:', deleteError);
          // Continue with deletion even if S3 delete fails
        }
      }
    }
    
    // Delete the carousel brand
    await CarouselBrand.findByIdAndDelete(id);
    
    res.json({ message: 'Carousel brand deleted successfully' });
  } catch (error) {
    console.error('Error deleting carousel brand:', error);
    res.status(500).json({ message: 'Failed to delete carousel brand', error: error.message });
  }
});

// Toggle carousel brand active status (Admin only)
router.put('/toggle/:id', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    
    // Find the carousel brand
    const carouselBrand = await CarouselBrand.findById(id);
    
    if (!carouselBrand) {
      return res.status(404).json({ message: 'Carousel brand not found' });
    }
    
    // Toggle active status
    carouselBrand.active = !carouselBrand.active;
    
    await carouselBrand.save();
    
    res.json(carouselBrand);
  } catch (error) {
    console.error('Error toggling carousel brand status:', error);
    res.status(500).json({ message: 'Failed to toggle carousel brand status', error: error.message });
  }
});

// Reorder carousel brands (Admin only)
router.patch('/reorder', authenticateAdmin, isAdmin, async (req, res) => {
  try {
    const { orders } = req.body;
    
    if (!orders || !Array.isArray(orders)) {
      return res.status(400).json({ message: 'Invalid orders data' });
    }
    
    // Update orders
    const updatePromises = orders.map(item => {
      return CarouselBrand.findByIdAndUpdate(
        item.id,
        { order: Number(item.order) },
        { new: true }
      );
    });
    
    const updatedCarouselBrands = await Promise.all(updatePromises);
    
    res.json({
      message: 'Carousel brands reordered successfully',
      carouselBrands: updatedCarouselBrands
    });
  } catch (error) {
    console.error('Error reordering carousel brands:', error);
    res.status(500).json({ message: 'Failed to reorder carousel brands', error: error.message });
  }
});

module.exports = router; 