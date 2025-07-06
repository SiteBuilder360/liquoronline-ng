const path = require('path');
const dotenv = require('dotenv');

// Import product normalizer
const { normalizeProducts, validateProducts } = require('./utils/productNormalizer');

// Determine which .env file to use based on NODE_ENV
const envFile = process.env.NODE_ENV === 'production' ? '.env.production' : '.env.local';

// Load the appropriate environment file with explicit path
const result = dotenv.config({ path: path.resolve(__dirname, envFile) });

// Fallback to default .env if specific file not found
if (result.error) {
  console.log(`Environment file ${envFile} not found, falling back to default .env`);
  dotenv.config({ path: path.resolve(__dirname, '.env') });
}

// Debug environment variables
console.log('Environment file used:', envFile);
console.log('Environment variables loaded:');
console.log('- CLIENT_URL:', process.env.CLIENT_URL);
console.log('- PORT:', process.env.PORT);
console.log('- MONGODB_URI:', process.env.MONGODB_URI);

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const XLSX = require('./utils/sheetjsWrapper');
const { promisify } = require('util');
const copyFile = promisify(fs.copyFile);
const multer = require('multer');
const cookieParser = require('cookie-parser');
const jwt = require('jsonwebtoken');
const session = require('express-session');
// Import Turnstile verification middleware
const { verifyCaptcha } = require('./middleware/captcha');
const connectDB = require('./config/db');
const { Category, Brand, Country, Varietal, Type, Admin } = require('./models');
const { authenticateAdmin, JWT_SECRET } = require('./middleware/auth');
const { authenticateUser } = require('./middleware/auth');
const User = require('./models/User');
const Cart = require('./models/Cart');
const Wishlist = require('./models/Wishlist');
const Order = require('./models/Order');
const Notification = require('./models/Notification');
const AdminNotification = require('./models/AdminNotification');
const DiscountCode = require('./models/DiscountCode');
const { validateRegistration, validateLogin } = require('./middleware/validators');
const { sendOrderConfirmation } = require('./utils/emailService');
const { sendDiscordWebhook } = require('./utils/discordWebhook');
const adminPasswordResetRoutes = require('./routes/adminPasswordReset');
const uploadRoutes = require('./routes/uploadRoutes');
const adminRoutes = require('./routes/admin');
const http = require('http');
const socketIo = require('socket.io');
// Import email templates route
const emailTemplatesRoutes = require('./routes/emailTemplates');
// Import the customization routes
const customizationRoutes = require('./routes/customizationRoutes');
// Import the testimonial routes
const testimonialRoutes = require('./routes/testimonialRoutes');
// Import category routes
const categoryRoutes = require('./routes/categoryRoutes');
// Import client testimonial routes
const clientTestimonialRoutes = require('./routes/clientTestimonialRoutes');
const brandRoutes = require('./routes/brandRoutes');
const carouselBrandRoutes = require('./routes/carouselBrandRoutes');
// Import sales representative routes
const salesRepRoutes = require('./routes/salesRep');
// Import sales representative management routes
const salesRepManagementRoutes = require('./routes/salesRepManagement');
// Import newsletter routes
const newsletterRoutes = require('./routes/newsletterRoutes');
// Import privacy policy routes
const privacyPolicyRoutes = require('./routes/privacyPolicyRoutes');
// Import contact routes
const contactRoutes = require('./routes/contactRoutes');
// Import recommendation image settings routes
const recommendationImageSettingsRoutes = require('./routes/recommendationImageSettingsRoutes');
// Import trending image settings routes
const trendingImageSettingsRoutes = require('./routes/trendingImageSettingsRoutes');
const seoSettingsRoutes = require('./routes/seoSettingsRoutes');
// Import email templates loader script
const ensureEmailTemplates = require('./scripts/loadEmailTemplatesOnStartup');

const authenticateSalesRep = require('./middleware/salesRepAuth');

// Add MinIO S3 configuration
process.env.MINIO_ACCESS_KEY = process.env.MINIO_ACCESS_KEY || 'liquoronline-ng';
process.env.MINIO_ACCESS_SECRET = process.env.MINIO_ACCESS_SECRET || 'pX6Q9oBI7bsYLikGdyeqnzkSfjk8h5EEU21y9GGb';
process.env.MINIO_SERVER = process.env.MINIO_SERVER || 'us-east1.s3.hosting360.ca';
process.env.MINIO_BUCKET = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';

// Add backup-specific MinIO S3 configuration
process.env.MINIO_BACKUP_SERVER = process.env.MINIO_BACKUP_SERVER || 'us-east1.s3.hosting360.ca';
process.env.MINIO_BACKUP_ACCESS_KEY = process.env.MINIO_BACKUP_ACCESS_KEY || 'liquoronline-ng-bk';
process.env.MINIO_BACKUP_ACCESS_SECRET = process.env.MINIO_BACKUP_ACCESS_SECRET || 'n9V1Rmm7L9QDHsL8b1N1GWRtcKUdPyVjgyTt3LRW';
process.env.MINIO_BACKUP_BUCKET = process.env.MINIO_BACKUP_BUCKET || 'liquoronline-ng-backups';

const app = express();
const PORT = process.env.PORT;

// Create HTTP server and Socket.io instance
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: [process.env.CLIENT_URL],
    credentials: true
  }
});

console.log("process.env.CLIENT_URL", process.env.CLIENT_URL);
// Socket.io connection handler
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// console.log("Dotenv result:", result);
// console.log("Environment variables:", process.env);

// Connect to MongoDB
let dbConnection;
async function startServer() {
  try {
    // Connect to MongoDB
    dbConnection = await connectDB();
    if (!dbConnection) {
      console.error('Failed to connect to MongoDB. Exiting application.');
      process.exit(1);
    }
    
    // Clean up any duplicates in taxonomy collections on startup
    await cleanupTaxonomyDuplicates();
    
    // Ensure all required email templates exist in the database
    await ensureEmailTemplates();
    
    // Validate critical services after database connection is established
    const { validateServices } = require('./config/validation');
    await validateServices();

    // Start listening only after validation succeeds
    server.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
      
      // Copy Excel file from client public folder if it doesn't exist
      const clientExcelPath = path.join(__dirname, '..', 'client', 'public', 'products.xlsx');
      if (fs.existsSync(clientExcelPath) && !fs.existsSync(EXCEL_FILE_PATH)) {
        fs.copyFileSync(clientExcelPath, EXCEL_FILE_PATH);
        console.log('Copied Excel file from client public folder');
      }
    });
  } catch (error) {
    console.error('Failed to start the server:', error);
    process.exit(1);
  }
}

// Middleware
app.use(cors({
  origin: [process.env.CLIENT_URL],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Session configuration (simplified - no longer needed for captcha)
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-session-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  name: 'app.sid',
  cookie: {
    secure: false, // Set to false for development (localhost)
    httpOnly: true,
    maxAge: 30 * 60 * 1000, // 30 minutes
    sameSite: 'lax'
  }
}));

app.use('/public', express.static(path.join(__dirname, 'public')));

// Register API routes
app.use('/api/upload', uploadRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/admin', adminPasswordResetRoutes);
// adminManagementRoutes is already registered at the top
app.use('/api/sales-rep', salesRepRoutes);
app.use('/api/manage-sales-rep', salesRepManagementRoutes);
app.use('/api/email-templates', emailTemplatesRoutes);
app.use('/api/customizations', customizationRoutes);
app.use('/api/testimonials', testimonialRoutes);
app.use('/api/popular-categories', categoryRoutes);
app.use('/api/client-testimonials', clientTestimonialRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/carousel-brands', carouselBrandRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/privacy-policy', privacyPolicyRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/recommendation-image-settings', recommendationImageSettingsRoutes);
app.use('/api/trending-image-settings', trendingImageSettingsRoutes);
app.use('/api/seo-settings', seoSettingsRoutes);

// Dynamic robots.txt route
app.get('/robots.txt', async (req, res) => {
  try {
    const { SEOSettings } = require('./models');
    const seoSettings = await SEOSettings.findOne();
    // CLIENT REQUIREMENT: Default to NO search engine visibility
    // Only enable indexing if database explicitly has indexingEnabled: true
    const indexingEnabled = seoSettings && seoSettings.indexingEnabled === true;
    
    let robotsContent;
    
    if (indexingEnabled) {
      // Allow indexing - use the current robots.txt content
      robotsContent = `User-agent: *
Allow: /

# Important pages for SEO
Allow: /shop
Allow: /product/*
Allow: /about
Allow: /contact
Allow: /category/*
Allow: /brand/*

# Block admin and sensitive areas
Disallow: /admin/
Disallow: /api/
Disallow: /checkout
Disallow: /my-account
Disallow: /cart

# Sitemap location
Sitemap: https://demo.liquoronline.ca/sitemap.xml

# Crawl delay (optional)
Crawl-delay: 1`;
    } else {
      // Block indexing - client requirement: disable by default
      robotsContent = `User-agent: *
Disallow: /

# Sitemap location (still available but not crawled)
Sitemap: https://demo.liquoronline.ca/sitemap.xml`;
    }
    
    res.setHeader('Content-Type', 'text/plain');
    res.send(robotsContent);
  } catch (error) {
    console.error('Error serving robots.txt:', error);
    // Default to blocking indexing on error
    res.setHeader('Content-Type', 'text/plain');
    res.send('User-agent: *\nDisallow: /');
  }
});

// Cloudflare Turnstile verification (captcha routes removed - using middleware only)

// Configure multer for file uploads
// const storage = multer.diskStorage({
//   destination: function(req, file, cb) {
//     cb(null, path.join(__dirname, 'temp'));
//   },
//   filename: function(req, file, cb) {
//     cb(null, 'temp-upload.xlsx');
//   }
// });

// ... existing code ...

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function(req, file, cb) {
    cb(null, path.join(__dirname, 'temp'));
  },
  filename: function(req, file, cb) {
    cb(null, 'temp-upload.xlsx');
  }
});

const upload = multer({ 
  storage: storage,
  fileFilter: function(req, file, cb) {
    // Check if file is Excel
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext !== '.xlsx' && ext !== '.xls') {
      return cb(new Error('Only Excel files are allowed'));
    }
    cb(null, true);
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // Reduced to 5MB max file size for better reliability
  } 
});

// ... existing code ...

// Upload and replace products Excel file
app.post('/api/products/upload', upload.single('excelFile'), async (req, res) => {
  // Add a longer timeout for this route
  req.setTimeout(120000); // 120 seconds
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    console.log(`Processing Excel file: ${req.file.originalname} (${req.file.size} bytes)`);
    
    // Create a backup of current database state before replacing with new products
    console.log('Creating backup of current database state before replacing products...');
    await backupExcelFile(true);
    
    // Replace the current Excel file with the uploaded one
    const tempFilePath = req.file.path;
    
    // Verify the file is a valid Excel file
    try {
      // Try to read the file to ensure it's valid
      const workbook = XLSX.readFile(tempFilePath);
      const worksheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[worksheetName];
      const uploadedProducts = XLSX.utils.sheet_to_json(worksheet);
      
      if (!Array.isArray(uploadedProducts)) {
        throw new Error('Invalid Excel format');
      }
      
      console.log(`Uploaded file contains ${uploadedProducts.length} products`);
      
      // Get current products to compare fields
      let currentProducts = [];
      if (fs.existsSync(EXCEL_FILE_PATH)) {
        const currentWorkbook = XLSX.readFile(EXCEL_FILE_PATH);
        const currentWorksheetName = currentWorkbook.SheetNames[0];
        const currentWorksheet = currentWorkbook.Sheets[currentWorksheetName];
        currentProducts = XLSX.utils.sheet_to_json(currentWorksheet);
      }
      
      // ... existing validation code ...
      
      // If all validations pass, proceed with file replacement
      // Copy the file to replace the products.xlsx
      // Read the file into memory first to minimize file operations
      const fileBuffer = fs.readFileSync(tempFilePath);
      fs.writeFileSync(EXCEL_FILE_PATH, fileBuffer);
      
      // Clean up the temp file immediately after copying
      try {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
      } catch (cleanupError) {
        console.error('Error cleaning up temp file:', cleanupError);
        // Don't fail the request if cleanup fails
      }
      
      // First normalize and validate the products
      const { normalizeProducts, validateProducts } = require('./utils/productNormalizer');
      const normalizedProducts = normalizeProducts(uploadedProducts);
      
      // Extract taxonomy data AFTER normalization to ensure proper field mapping
      const { categories, brands, countries, varietals, types } = extractUniqueValues(normalizedProducts);
      
      console.log('Extracted taxonomy counts:');
      console.log(`- Categories: ${categories.length}`);
      console.log(`- Brands: ${brands.length}`);
      console.log(`- Countries: ${countries.length}`);
      console.log(`- Varietals: ${varietals.length}`);
      console.log(`- Types: ${types.length}`);
      
      // Validate the normalized products to catch data issues
      const validationResults = validateProducts(normalizedProducts);
      
      // If there are validation errors, return them to the client instead of attempting database insert
      if (validationResults.errorCount > 0) {
        console.log(`Found ${validationResults.errorCount} products with validation errors`);
        
        // Keep the uploaded file, but return an error with detailed information
        return res.status(400).json({
          error: 'Excel file contains invalid product data',
          details: {
            message: 'Some products contain invalid data that cannot be saved to the database',
            validationResults,
            errorCount: validationResults.errorCount,
            totalProducts: validationResults.totalProducts,
            invalidProducts: validationResults.invalidProducts.slice(0, 10) // Limit to first 10 for reasonable response size
          }
        });
      }
      
      // Proceed with database updates if validation passed
      try {
        // First update all taxonomy collections at once
        await Promise.all([
          updateTaxonomyCollection(Category, categories),
          updateTaxonomyCollection(Brand, brands),
          updateTaxonomyCollection(Country, countries),
          updateTaxonomyCollection(Varietal, varietals),
          updateTaxonomyCollection(Type, types)
        ]);
        
        // Now handle products
        const { Product } = require('./models');
        
        // Clear existing products
        await Product.deleteMany({});
        
        console.log(`Normalized ${normalizedProducts.length} products for MongoDB insertion`);
        
        // Insert all products at once
        await Product.insertMany(normalizedProducts);
        console.log(`Successfully saved ${normalizedProducts.length} products to MongoDB database`);
        
        // Emit socket event to notify clients of updated products
        io.emit('stockUpdated', normalizedProducts);
        
        // Wait a brief moment to allow the server to process operations before writing taxonomy files
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Now write taxonomy files
        const taxonomyDir = path.join(__dirname, 'public', 'taxonomy');
        if (!fs.existsSync(taxonomyDir)) {
          fs.mkdirSync(taxonomyDir, { recursive: true });
        }
        
        // Ensure we write individual taxonomy files
        fs.writeFileSync(
          path.join(taxonomyDir, 'categories.json'), 
          JSON.stringify(categories, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'brands.json'), 
          JSON.stringify(brands, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'countries.json'), 
          JSON.stringify(countries, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'varietals.json'), 
          JSON.stringify(varietals, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'types.json'), 
          JSON.stringify(types, null, 2)
        );
        
        // Prepare taxonomy count results
        const taxonomyCounts = {
          categories: categories.length,
          brands: brands.length,
          countries: countries.length,
          varietals: varietals.length,
          types: types.length,
          products: normalizedProducts.length
        };
        
        // Also update the combined taxonomy file
        const combinedTaxonomy = {
          categories,
          brands,
          countries,
          varietals,
          types
        };
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'all_taxonomy.json'),
          JSON.stringify(combinedTaxonomy, null, 2)
        );
        
        // Prepare a smaller response object for production
        const responseData = { 
          success: true, 
          message: 'Products file replaced successfully and synced to MongoDB',
          productCount: uploadedProducts.length,
          taxonomyExtracted: true,
          taxonomyCounts
        };
        
        // Set headers to prevent caching
        res.setHeader('Cache-Control', 'no-store');
        res.setHeader('Content-Type', 'application/json');
        
        // Send success response
        return res.json(responseData);
      } catch (dbError) {
        console.error('Error updating database:', dbError);
        
        // Provide a more helpful error message
        const errorMessage = dbError.name === 'ValidationError' 
          ? 'Product validation failed: Some fields have invalid data types'
          : dbError.message;
        
        // Extract specific validation errors if available
        let validationDetails = {};
        if (dbError.name === 'ValidationError' && dbError.errors) {
          validationDetails = Object.keys(dbError.errors).reduce((acc, field) => {
            acc[field] = dbError.errors[field].message;
            return acc;
          }, {});
        }
        
        return res.status(500).json({ 
          error: 'Database update failed', 
          details: {
            message: errorMessage,
            validationErrors: validationDetails
          }
        });
      }
    } catch (err) {
      console.error('Error processing Excel file:', err);
      
      // Remove temp file
      try {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
      } catch (cleanupError) {
        console.error('Error cleaning up temp file after error:', cleanupError);
      }
      
      // Set headers to prevent caching
      res.setHeader('Cache-Control', 'no-store');
      res.setHeader('Content-Type', 'application/json');
      
      return res.status(400).json({ 
        error: 'Invalid Excel file format',
        details: {
          message: err.message || 'Could not process the Excel file'
        }
      });
    }
  } catch (error) {
    console.error('Error uploading products file:', error);
    
    // Set headers to prevent caching
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Type', 'application/json');
    
    try {
      res.status(500).json({ 
        error: 'Failed to upload products file',
        details: {
          message: error.message || 'An unexpected error occurred'
        }
      });
    } catch (headerError) {
      console.error('Error setting response headers:', headerError);
      res.status(500).end();
    }
  }
});

// ... existing code ...

// const upload = multer({ 
//   storage: storage,
//   fileFilter: function(req, file, cb) {
//     // Check if file is Excel
//     const ext = path.extname(file.originalname).toLowerCase();
//     if (ext !== '.xlsx' && ext !== '.xls') {
//       return cb(new Error('Only Excel files are allowed'));
//     }
//     cb(null, true);
//   },
//   limits: {
//     fileSize: 10 * 1024 * 1024 // 10MB max file size
//   } 
// });

// Ensure temp directory exists
const tempDir = path.join(__dirname, 'temp');
if (!fs.existsSync(tempDir)) {
  fs.mkdirSync(tempDir, { recursive: true });
}

// Store path to Excel file
const EXCEL_FILE_PATH = path.join(__dirname, 'public', 'products.xlsx');
const BACKUP_FOLDER = path.join(__dirname, 'backups');

// Default backup retention count
let BACKUP_RETENTION_COUNT = 10;

// Ensure backup folder exists
if (!fs.existsSync(BACKUP_FOLDER)) {
  fs.mkdirSync(BACKUP_FOLDER, { recursive: true });
}

const { uploadBackupToS3, listBackupsFromS3, getBackupFromS3, deleteBackupFromS3 } = require('./utils/backupMinioClient');

// Create a backup of the Excel file
async function backupExcelFile(inMemoryMode = false) {
  try {
    // We'll generate the backup from the current database state rather than the Excel file
    // This ensures consistent format, columns, and up-to-date data
    
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const backupFilename = `products-backup-${timestamp}.xlsx`;
    
    console.log('Creating database backup in memory...');
    
    // Get products from MongoDB
    const { Product } = require('./models');
    const products = await Product.find({});
    
    if (!products || products.length === 0) {
      console.log('No products found in MongoDB database for backup');
      return null;
    }
    
    console.log(`Generating Excel backup from ${products.length} MongoDB products`);
    
    // Load the Excel template to ensure consistent formatting
    let templateWorkbook;
    const formatTemplatePath = path.join(__dirname, 'format', 'B Test Website Prod Import May 3 2025.xlsx');
    
    if (fs.existsSync(formatTemplatePath)) {
      console.log('Using Excel format template for backup consistency');
      // Use template if it exists
      templateWorkbook = XLSX.readFile(formatTemplatePath);
      
      // Get the template headers to ensure exact column matching
      const worksheetName = templateWorkbook.SheetNames[0];
      const templateWorksheet = templateWorkbook.Sheets[worksheetName];
      const templateData = XLSX.utils.sheet_to_json(templateWorksheet, { header: 1 });
      const templateHeaders = templateData.length > 0 ? templateData[0] : [];
      
      console.log('Template has', templateHeaders.length, 'columns for backup');
      
      // Format products to exactly match the template columns
      const formattedProducts = products.map(product => {
        // Convert Mongoose object to plain object
        const p = product.toObject ? product.toObject() : product;
        
        // Create object with only the columns from the template, in the same order
        const result = {};
        
        // Set each column from the template, with appropriate defaults
        templateHeaders.forEach(header => {
          switch(header) {
            case 'SKU':
              result[header] = p.sku || p.id || '';
              break;
            case 'post_title':
              result[header] = p.post_title || p.name || '';
              break;
            case 'post_excerpt':
              result[header] = p.post_excerpt || p.description || '';
              break;
            case 'tax:Country':
              result[header] = p['tax:Country'] || (p.country ? p.country.toUpperCase() : '');
              break;
            case 'tax:product_cat':
              result[header] = p['tax:product_cat'] || (p.category ? p.category.toUpperCase() : '');
              break;
            case 'tax:type':
              result[header] = p['tax:type'] || (p.type ? p.type.toUpperCase() : '');
              break;
            case 'ADD tax:wine_varietal':
              result[header] = p['tax:wine_varietal'] || (p.varietal ? p.varietal.toUpperCase() : '');
              break;
            case 'TAX:PRODUCT_BRAND':
              result[header] = p['tax:product_brand'] || (p.brand ? p.brand.toUpperCase() : '');
              break;
            case 'attribute:pa_color':
              result[header] = p['attribute:pa_color'] || '';
              break;
            case 'cost_price':
              result[header] = p.cost_price || (p.price ? parseFloat((p.price * 0.8).toFixed(2)) : 0);
              break;
            case 'regular_price':
              result[header] = p.regular_price || p.price || 0;
              break;
            case 'stock':
              result[header] = p.stock || p.stock_quantity || 0;
              break;
            case 'weight':
              result[header] = p.weight || '3 LB';
              break;
            case 'tax:product_tag':
              result[header] = p['tax:product_tag'] || '';
              break;
            case 'attribute:pa_product-count':
              result[header] = p['attribute:pa_product-count'] || '';
              break;
            case 'images':
              result[header] = p.images || p.image || '';
              break;
            case 'attribute:pa_product-volume':
              result[header] = p['attribute:pa_product-volume'] || (p.size ? p.size.toUpperCase().replace('ml', ' ML') : '750 ML');
              break;
            case 'tax:product_visibility':
              result[header] = p['tax:product_visibility'] || 'visible';
              break;
            case 'tax:product_type':
              result[header] = p['tax:product_type'] || 'simple';
              break;
            case 'purchase_note':
              result[header] = p.purchase_note || 'yes';
              break;
            case 'tax_status':
              result[header] = p.tax_status || 'taxable';
              break;
            case 'sold_individually':
              result[header] = p.sold_individually || 'no';
              break;
            case 'backorders':
              result[header] = p.backorders || 'no';
              break;
            case 'stock_status':
              result[header] = p.stock_status || 'instock';
              break;
            case 'visibility':
              result[header] = p.visibility || 'visible';
              break;
            case 'post_status':
              result[header] = p.post_status || 'publish';
              break;
            case 'comment_status':
              result[header] = p.comment_status || 'open';
              break;
            default:
              // For any unknown columns in the template, try to copy from product or set empty string
              result[header] = p[header] || '';
          }
        });
        
        // Add status fields for filtering, ONLY if they're in the template
        if (templateHeaders.includes('isHot')) {
          result['isHot'] = p.isHot || false;
        }
        if (templateHeaders.includes('isLimitedEdition')) {
          result['isLimitedEdition'] = p.isLimitedEdition || false;
        }
        if (templateHeaders.includes('isRecommended')) {
          result['isRecommended'] = p.isRecommended || false;
        }
        if (templateHeaders.includes('isSpecial')) {
          result['isSpecial'] = p.isSpecial || false;
        }
        if (templateHeaders.includes('isTrending')) {
          result['isTrending'] = p.isTrending || false;
        }
        
        return result;
      });
      
      // Create a new workbook in memory
      const workbook = XLSX.utils.book_new();
      
      // Convert formatted products array to worksheet
      const outputWorksheet = XLSX.utils.json_to_sheet(formattedProducts);
      
      // Add the worksheet to the workbook
      XLSX.utils.book_append_sheet(workbook, outputWorksheet, "Products");
      
      // Convert to buffer for upload to MinIO
      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    
    // Upload to MinIO S3 instead of storing locally
      const uploadResult = await uploadBackupToS3(excelBuffer, backupFilename);
    console.log(`Backup created in MinIO S3: ${uploadResult.url}`);
    
    // Keep only the most recent backups on S3 based on retention setting
    const backupsList = await listBackupsFromS3();
    
    // If we have more than MAX_BACKUPS files, delete the oldest ones
    if (backupsList.length > BACKUP_RETENTION_COUNT) {
      console.log(`Removing ${backupsList.length - BACKUP_RETENTION_COUNT} old backup files from S3...`);
      for (let i = BACKUP_RETENTION_COUNT; i < backupsList.length; i++) {
        await deleteBackupFromS3(backupsList[i].name);
        console.log(`Deleted old backup from S3: ${backupsList[i].name}`);
      }
    }
    
    return uploadResult.url;
    } else {
      console.log('Format template not found, using basic backup format');
      
      // Create a simplified backup with basic product info
      const formattedProducts = products.map(product => {
        // Convert Mongoose object to plain object
        const p = product.toObject ? product.toObject() : product;
        
        return {
          'SKU': p.sku || p.id || '',
          'post_title': p.post_title || p.name || '',
          'post_excerpt': p.post_excerpt || p.description || '',
          'tax:Country': p['tax:Country'] || (p.country ? p.country.toUpperCase() : ''),
          'tax:product_cat': p['tax:product_cat'] || (p.category ? p.category.toUpperCase() : ''),
          'tax:type': p['tax:type'] || (p.type ? p.type.toUpperCase() : ''),
          'ADD tax:wine_varietal': p['tax:wine_varietal'] || (p.varietal ? p.varietal.toUpperCase() : ''),
          'TAX:PRODUCT_BRAND': p['tax:product_brand'] || (p.brand ? p.brand.toUpperCase() : ''),
          'attribute:pa_color': p['attribute:pa_color'] || '',
          'cost_price': p.cost_price || (p.price ? parseFloat((p.price * 0.8).toFixed(2)) : 0),
          'regular_price': p.regular_price || p.price || 0,
          'stock': p.stock || p.stock_quantity || 0,
          'weight': p.weight || '3 LB',
          'tax:product_tag': p['tax:product_tag'] || '',
          'attribute:pa_product-count': p['attribute:pa_product-count'] || '',
          'images': p.images || p.image || '',
          'attribute:pa_product-volume': p['attribute:pa_product-volume'] || (p.size ? p.size.toUpperCase().replace('ml', ' ML') : '750 ML'),
          'tax:product_visibility': p['tax:product_visibility'] || 'visible',
          'tax:product_type': p['tax:product_type'] || 'simple',
          'purchase_note': p.purchase_note || 'yes',
          'tax_status': p.tax_status || 'taxable',
          'sold_individually': p.sold_individually || 'no',
          'backorders': p.backorders || 'no',
          'stock_status': p.stock_status || 'instock',
          'visibility': p.visibility || 'visible',
          'post_status': p.post_status || 'publish',
          'comment_status': p.comment_status || 'open'
        };
      });
      
      // Create a new workbook in memory
      const workbook = XLSX.utils.book_new();
      
      // Convert formatted products array to worksheet
      const outputWorksheet = XLSX.utils.json_to_sheet(formattedProducts);
      
      // Add the worksheet to the workbook
      XLSX.utils.book_append_sheet(workbook, outputWorksheet, "Products");
      
      // Convert to buffer for upload to MinIO
      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      
      // Upload to MinIO S3 instead of storing locally
      const uploadResult = await uploadBackupToS3(excelBuffer, backupFilename);
      console.log(`Backup created in MinIO S3 with basic format: ${uploadResult.url}`);
      
      // Keep only the most recent backups on S3 based on retention setting
      const backupsList = await listBackupsFromS3();
      
      // If we have more than MAX_BACKUPS files, delete the oldest ones
      if (backupsList.length > BACKUP_RETENTION_COUNT) {
        console.log(`Removing ${backupsList.length - BACKUP_RETENTION_COUNT} old backup files from S3...`);
        for (let i = BACKUP_RETENTION_COUNT; i < backupsList.length; i++) {
          await deleteBackupFromS3(backupsList[i].name);
          console.log(`Deleted old backup from S3: ${backupsList[i].name}`);
        }
      }
      
      return uploadResult.url;
    }
  } catch (error) {
    console.error('Error creating backup in S3:', error);
    return null;
  }
}

// Helper function to read products from Excel
function readProductsFromExcel() {
  try {
    if (!fs.existsSync(EXCEL_FILE_PATH)) {
      console.log('Excel file not found, returning empty array');
      return [];
    }
    
    // Read the Excel file
    const workbook = XLSX.readFile(EXCEL_FILE_PATH);
    
    // Get the first worksheet
    const worksheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[worksheetName];
    
    // Convert to JSON
    const products = XLSX.utils.sheet_to_json(worksheet);
    return products;
  } catch (error) {
    console.error('Error reading Excel file:', error);
    return [];
  }
}

// Helper function to write products to Excel
async function writeProductsToExcel(products) {
  try {
    // Create a backup before writing
    await backupExcelFile();
    
    // Create a new workbook
    const workbook = XLSX.utils.book_new();
    
    // Convert products array to worksheet
    const worksheet = XLSX.utils.json_to_sheet(products);
    
    // Add the worksheet to the workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, "Products");
    
    // Write the workbook to file
    XLSX.writeFile(workbook, EXCEL_FILE_PATH);
    
    console.log(`Excel file updated with ${products.length} products`);
    
    // Emit the updated products to all connected clients
    io.emit('stockUpdated', products);
    
    return true;
  } catch (error) {
    console.error('Error writing to Excel file:', error);
    return false;
  }
}

// Upload and replace products Excel file
// app.post('/api/products/upload', upload.single('excelFile'), async (req, res) => {
//   try {
//     if (!req.file) {
//       return res.status(400).json({ error: 'No file uploaded' });
//     }
    
//     // Create a backup of current file
//     await backupExcelFile();
    
//     // Replace the current Excel file with the uploaded one
//     const tempFilePath = req.file.path;
    
//     // Verify the file is a valid Excel file
//     try {
//       // Try to read the file to ensure it's valid
//       const workbook = XLSX.readFile(tempFilePath);
//       const worksheetName = workbook.SheetNames[0];
//       const worksheet = workbook.Sheets[worksheetName];
//       const uploadedProducts = XLSX.utils.sheet_to_json(worksheet);
      
//       if (!Array.isArray(uploadedProducts)) {
//         throw new Error('Invalid Excel format');
//       }
      
//       console.log(`Uploaded file contains ${uploadedProducts.length} products`);
      
//       // Get current products to compare fields
//       let currentProducts = [];
//       if (fs.existsSync(EXCEL_FILE_PATH)) {
//         const currentWorkbook = XLSX.readFile(EXCEL_FILE_PATH);
//         const currentWorksheetName = currentWorkbook.SheetNames[0];
//         const currentWorksheet = currentWorkbook.Sheets[currentWorksheetName];
//         currentProducts = XLSX.utils.sheet_to_json(currentWorksheet);
//       }
      
//       // Define required fields
//       const requiredFields = [
//         'name', 'post_title', // Name (either field is acceptable)
//         'regular_price', 'price', // Price (either field is acceptable)
//         'stock', 'stock_quantity', // Stock (either field is acceptable)
//         'category', 'tax:product_cat', // Category (either field is acceptable)
//         'size', 'attribute:pa_product-volume' // Size (either field is acceptable)
//       ];
      
//       // Get all field names from current products
//       const currentFieldNames = new Set();
//       if (currentProducts.length > 0) {
//         currentProducts.forEach(product => {
//           Object.keys(product).forEach(field => {
//             currentFieldNames.add(field);
//           });
//         });
//       }
      
//       // Check if uploaded file has all fields from current file
//       const uploadedFieldNames = new Set();
//       uploadedProducts.forEach(product => {
//         Object.keys(product).forEach(field => {
//           uploadedFieldNames.add(field);
//         });
//       });
      
//       const missingFields = [];
//       currentFieldNames.forEach(field => {
//         if (!uploadedFieldNames.has(field)) {
//           missingFields.push(field);
//         }
//       });
      
//       if (missingFields.length > 0) {
//         return res.status(400).json({
//           error: 'Uploaded Excel file is missing fields that exist in the current file',
//           details: {
//             missingFields,
//             message: `These fields exist in the current Excel file but are missing in the uploaded file: ${missingFields.join(', ')}`
//           }
//         });
//       }
      
//       // Validate all products have required fields
//       const invalidProducts = [];
//       uploadedProducts.forEach((product, index) => {
//         const issues = [];
        
//         // Check name
//         if ((!product.name || !product.name.trim()) && (!product.post_title || !product.post_title.trim())) {
//           issues.push('Name is required (missing name and post_title)');
//         }
        
//         // Check price
//         if ((!product.regular_price && product.regular_price !== 0) && (!product.price && product.price !== 0)) {
//           issues.push('Price is required (missing regular_price and price)');
//         }
        
//         // Check stock
//         if ((!product.stock && product.stock !== 0) && (!product.stock_quantity && product.stock_quantity !== 0)) {
//           issues.push('Stock is required (missing stock and stock_quantity)');
//         }
        
//         // Check category
//         if ((!product.category || !product.category.trim()) && 
//             (!product['tax:product_cat'] || !product['tax:product_cat'].trim())) {
//           issues.push('Category is required (missing category and tax:product_cat)');
//         }
        
//         // Check size - allow numeric values without "ml", values with lowercase "ml", and values with capital "ML"
//         if ((product.size === undefined || product.size === null || (typeof product.size === 'string' && !product.size.trim())) && 
//             (product['attribute:pa_product-volume'] === undefined || product['attribute:pa_product-volume'] === null || 
//             (typeof product['attribute:pa_product-volume'] === 'string' && !product['attribute:pa_product-volume'].trim()))) {
//           issues.push('Size is required (missing size and attribute:pa_product-volume)');
//         }
        
//         // Check image
//         if ((!product.image || !product.image.trim()) && 
//             (!product.image_url || !product.image_url.trim()) &&
//             (!product.images || !product.images.trim())) {
//           issues.push('Image is required (missing image, image_url, and images)');
//         }
        
//         if (issues.length > 0) {
//           const productName = product.name || product.post_title || `Product at row ${index + 2}`; // +2 for Excel row (header + 1-based index)
//           invalidProducts.push({
//             product: productName,
//             row: index + 2, // Excel row number
//             issues
//           });
//         }
//       });
      
//       if (invalidProducts.length > 0) {
//         return res.status(400).json({
//           error: 'Some products are missing required fields',
//           details: {
//             invalidProducts,
//             message: `${invalidProducts.length} products have missing required fields. Please fix these issues and upload again.`
//           }
//         });
//       }
      
//       // If all validations pass, proceed with file replacement
//       // Copy the file to replace the products.xlsx
//       fs.copyFileSync(tempFilePath, EXCEL_FILE_PATH);
      
//       // Clean up the temp file
//       if (fs.existsSync(tempFilePath)) {
//         fs.unlinkSync(tempFilePath);
//       }
      
//       // Read the new products to confirm
//       const products = readProductsFromExcel();
      
//       // After successful file upload and validation, automatically extract taxonomy data
//       let taxonomyCounts = null;
//       try {
//         // Extract taxonomy data from products
//         const { categories, brands, countries, varietals, types } = extractUniqueValues(products);
        
//         // Save to taxonomy files
//         const taxonomyDir = path.join(__dirname, 'public', 'taxonomy');
//         if (!fs.existsSync(taxonomyDir)) {
//           fs.mkdirSync(taxonomyDir, { recursive: true });
//         }
        
//         // Write each taxonomy to its own JSON file
//         fs.writeFileSync(
//           path.join(taxonomyDir, 'categories.json'), 
//           JSON.stringify(categories, null, 2)
//         );
        
//         fs.writeFileSync(
//           path.join(taxonomyDir, 'brands.json'), 
//           JSON.stringify(brands, null, 2)
//         );
        
//         fs.writeFileSync(
//           path.join(taxonomyDir, 'countries.json'), 
//           JSON.stringify(countries, null, 2)
//         );
        
//         fs.writeFileSync(
//           path.join(taxonomyDir, 'varietals.json'), 
//           JSON.stringify(varietals, null, 2)
//         );
        
//         fs.writeFileSync(
//           path.join(taxonomyDir, 'types.json'), 
//           JSON.stringify(types, null, 2)
//         );
        
//         // Update MongoDB collections
//         try {
//           // Update collections with new values
//           await updateTaxonomyCollection(Category, categories);
//           await updateTaxonomyCollection(Brand, brands);
//           await updateTaxonomyCollection(Country, countries);
//           await updateTaxonomyCollection(Varietal, varietals);
//           await updateTaxonomyCollection(Type, types);
          
//           // Save products to MongoDB database
//           try {
//             const { Product } = require('./models');
            
//             // Clear existing products
//             await Product.deleteMany({});
            
//             // Insert all products at once
//             await Product.insertMany(products);
//             console.log(`Successfully saved ${products.length} products to MongoDB database`);
            
//             // Emit socket event to notify clients of updated products
//             io.emit('stockUpdated', products);
//             console.log('MongoDB taxonomy collections updated after Excel upload');
            
//             taxonomyCounts = {
//               categories: categories.length,
//               brands: brands.length,
//               countries: countries.length,
//               varietals: varietals.length,
//               types: types.length,
//               products: products.length
//             };
//           } catch (productDbError) {
//             console.error('Error saving products to MongoDB:', productDbError);
//             // Continue even if MongoDB product save fails
//           }
//         } catch (dbError) {
//           console.error('Error updating MongoDB taxonomy collections after upload:', dbError);
//           // Continue even if MongoDB update fails
//         }
//       } catch (taxonomyError) {
//         console.error('Error extracting taxonomy data after upload:', taxonomyError);
//         // Continue even if taxonomy extraction fails
//       }
      
//       res.json({ 
//         success: true, 
//         message: 'Products file replaced successfully',
//         productCount: products.length,
//         taxonomyExtracted: taxonomyCounts !== null,
//         taxonomyCounts
//       });
//     } catch (err) {
//       // Remove temp file
//       if (fs.existsSync(tempFilePath)) {
//         fs.unlinkSync(tempFilePath);
//       }
      
//       return res.status(400).json({ 
//         error: 'Invalid Excel file format',
//         details: err.message
//       });
//     }
//   } catch (error) {
//     console.error('Error uploading products file:', error);
//     res.status(500).json({ 
//       error: 'Failed to upload products file',
//       details: error.message
//     });
//   }
// });

// API Routes

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    // Get products from MongoDB only
    const { Product } = require('./models');
    const products = await Product.find({});
    console.log(`Returning ${products.length} products from MongoDB`);
    res.json(products);
  } catch (error) {
    console.error('Error fetching products from MongoDB:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Add a new product
app.post('/api/products', async (req, res) => {
  try {
    // Get the new product data
    const newProductData = req.body;
    
    if (!newProductData || !newProductData.name) {
      return res.status(400).json({ error: 'Invalid product data' });
    }
    
    const { Product } = require('./models');
    
    // Generate a new product ID safely
    let productId;
    
    try {
      // Try the aggregation approach first, but with better error handling
    const highestProducts = await Product.aggregate([
        // Use a $project with $regexMatch to only consider numeric IDs
        { $project: {
            id: 1,
            isNumeric: { 
              $regexMatch: { 
                input: { $ifNull: ["$id", ""] }, 
                regex: /^\d+$/ 
              }
            }
          }
        },
        // Only match documents with numeric IDs
        { $match: { isNumeric: true } },
        // Now safely convert to numbers
      { $addFields: { numericId: { $toInt: "$id" } } },
      // Sort by the numeric ID in descending order
      { $sort: { numericId: -1 } },
      // Take just the first one (highest)
      { $limit: 1 }
    ]);
    
    // Extract the highest ID
    let maxId = highestProducts.length > 0 ? highestProducts[0].numericId : 0;
      if (isNaN(maxId) || maxId === null) maxId = 0;
    
    // Add 100 to ensure we're well clear of any existing IDs
      productId = maxId + 100;
    } catch (aggregateError) {
      console.error('Error finding highest product ID with aggregation:', aggregateError);
      
      // Fallback method: use a simple find and manual parsing
      try {
        const allProducts = await Product.find({}, 'id');
        
        // Manually find the highest numeric ID
        let maxId = 0;
        allProducts.forEach(product => {
          if (product.id && /^\d+$/.test(product.id)) {
            const numId = parseInt(product.id);
            if (!isNaN(numId) && numId > maxId) {
              maxId = numId;
            }
          }
        });
        
        // Add 100 to ensure we're well clear of any existing IDs
        productId = maxId + 100;
      } catch (fallbackError) {
        console.error('Error with fallback ID generation:', fallbackError);
        // Ultimate fallback: use current timestamp
        productId = Date.now();
      }
    }
    
    const now = new Date();
    const dateStr = now.toISOString();
    const productIdStr = productId.toString();
    
    // Create product with auto-generated fields
    const product = {
      id: productIdStr,
      ID: productIdStr,
      sku: `SKU-${productIdStr}-${Math.floor(Math.random() * 1000)}`,
      date_created: dateStr,
      date_modified: dateStr,
      ...newProductData
    };
    
    // Save to MongoDB
    try {
      const newProduct = new Product(product);
      await newProduct.save();
      console.log(`New product saved to MongoDB with ID ${productIdStr}`);
      
      // Emit socket event to notify clients of product update
      io.emit('productUpdated', newProduct);
      io.emit('stockUpdated', await Product.find({}));
      
      res.status(201).json({
        success: true,
        message: 'Product added successfully',
        product: newProduct
      });
    } catch (saveError) {
      // Check if it's a duplicate key error
      if (saveError.code === 11000) {
        console.log('Duplicate key error, using timestamp fallback ID');
        // Generate a completely random ID as fallback
        const fallbackId = Date.now().toString();
        
        // Try again with the fallback ID
        product.id = fallbackId;
        product.ID = fallbackId;
        product.sku = `SKU-${fallbackId}-${Math.floor(Math.random() * 1000)}`;
        
        const fallbackProduct = new Product(product);
        await fallbackProduct.save();
        
        console.log(`Used fallback ID for new product: ${fallbackId}`);
        
        // Emit socket event
        io.emit('productUpdated', fallbackProduct);
        io.emit('stockUpdated', await Product.find({}));
        
        res.status(201).json({
          success: true,
          message: 'Product added successfully (with fallback ID)',
          product: fallbackProduct
        });
      } else {
        // Not a duplicate key error, rethrow
        throw saveError;
      }
    }
  } catch (error) {
    console.error('Error adding product to MongoDB:', error);
    res.status(500).json({ 
      error: 'Failed to add product', 
      details: error.message 
    });
  }
});

// Update a product
app.put('/api/products/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    const productData = req.body;
    console.log(`Updating product with ID ${productId}`);
    
    const { Product } = require('./models');
    
    // Find the product in MongoDB
    const existingProduct = await Product.findOne({ id: productId });
    
    if (!existingProduct) {
      console.log(`Product with ID ${productId} not found in MongoDB`);
      return res.status(404).json({ error: 'Product not found' });
    }
    
    console.log(`Found product in MongoDB:`, existingProduct.name);
    
    // Update product with timestamp
    const updatedProduct = {
      ...productData,
      date_modified: new Date().toISOString()
    };
    
    // Make sure ID remains unchanged
    updatedProduct.id = productId;
    if (existingProduct.ID) updatedProduct.ID = existingProduct.ID;
    
    // Update in MongoDB
    const result = await Product.findOneAndUpdate(
      { id: productId }, 
      updatedProduct, 
      { new: true }
    );
    
    console.log(`Product updated in MongoDB: ${result.name}`);
    
    // Emit socket event to notify clients of product update
    io.emit('productUpdated', result);
    io.emit('stockUpdated', await Product.find({}));
    
    res.json({
      success: true,
      message: 'Product updated successfully',
      product: result
    });
  } catch (error) {
    console.error('Error updating product in MongoDB:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete a product
app.delete('/api/products/:id', async (req, res) => {
  try {
    const productId = req.params.id;
    console.log(`Deleting product with ID ${productId}`);
    
    const { Product } = require('./models');
    
    // Delete from MongoDB
    const result = await Product.deleteOne({ id: productId });
    
    if (result.deletedCount === 0) {
      console.log(`Product with ID ${productId} not found in MongoDB`);
      return res.status(404).json({ error: 'Product not found' });
    }
    
    console.log(`MongoDB deletion result: ${result.deletedCount} product(s) deleted`);
    
    // Also update the Excel file to maintain consistency
    try {
      // Read current products from Excel
      const currentProducts = readProductsFromExcel();
      
      // Filter out the deleted product
      const updatedProducts = currentProducts.filter(product => {
        // Convert all possible ID fields to string for comparison
        const productIdStr = String(productId).trim();
        const pIdStr = product.id ? String(product.id).trim() : '';
        const pIDStr = product.ID ? String(product.ID).trim() : '';
        const pSkuStr = product.sku ? String(product.sku).trim() : '';
        const pSKUStr = product.SKU ? String(product.SKU).trim() : '';
        
        // Check against all possible ID fields
        return (pIdStr !== productIdStr && 
                pIDStr !== productIdStr && 
                pSkuStr !== productIdStr && 
                pSKUStr !== productIdStr);
      });
      
      // Write updated products back to Excel
      if (updatedProducts.length !== currentProducts.length) {
        await writeProductsToExcel(updatedProducts);
        console.log(`Excel file updated, removed product ID: ${productId}`);
      } else {
        console.log(`Product ID ${productId} not found in Excel file, no update needed`);
      }
    } catch (excelError) {
      // Log error but don't fail the request
      console.error('Error updating Excel file after product deletion:', excelError);
    }
    
    // Emit socket event to notify clients of product deletion
    io.emit('productDeleted', { id: productId });
    io.emit('stockUpdated', await Product.find({}));
    
    res.json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting product from MongoDB:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Get product field structure
app.get('/api/products/structure', async (req, res) => {
  try {
    const { Product } = require('./models');
    const products = await Product.find({}).limit(100); // Limit to 100 to avoid performance issues
    
    if (!products || products.length === 0) {
      return res.json({ fields: [], sampleProduct: {}, fieldTypes: {} });
    }
    
    // Collect all possible field names
    const allFields = new Set();
    products.forEach(p => {
      // Convert Mongoose document to plain object
      const productObj = p.toObject();
      Object.keys(productObj).forEach(key => {
        // Skip internal Mongoose fields
        if (!key.startsWith('_') && key !== '__v') {
          allFields.add(key);
        }
      });
    });
    
    // Determine field types based on the first product that has the field
    const fieldTypes = {};
    const fields = Array.from(allFields);
    
    fields.forEach(field => {
      const product = products.find(p => p[field] !== undefined);
      if (product) {
        const value = product[field];
        fieldTypes[field] = typeof value;
      }
    });
    
    // Get a sample product (the most complete one)
    const sampleProduct = products.reduce((best, current) => {
      const bestObj = best.toObject();
      const currentObj = current.toObject();
      
      // Filter out Mongoose internal fields
      const bestFields = Object.keys(bestObj).filter(key => !key.startsWith('_') && key !== '__v').length;
      const currentFields = Object.keys(currentObj).filter(key => !key.startsWith('_') && key !== '__v').length;
      
      return currentFields > bestFields ? current : best;
    }, products[0]);
    
    // Convert to plain object and remove Mongoose internal fields
    const sampleProductObj = sampleProduct.toObject();
    Object.keys(sampleProductObj).forEach(key => {
      if (key.startsWith('_') || key === '__v') {
        delete sampleProductObj[key];
      }
    });
    
    res.json({
      fields,
      sampleProduct: sampleProductObj,
      fieldTypes
    });
  } catch (error) {
    console.error('Error getting product structure from MongoDB:', error);
    res.status(500).json({ error: 'Failed to get product structure' });
  }
});

// Download the current products Excel file
app.get('/api/products/download', async (req, res) => {
  try {
    // Get products from MongoDB
    const { Product } = require('./models');
    const products = await Product.find({});
    
    if (!products || products.length === 0) {
      return res.status(404).json({ error: 'No products found in MongoDB database' });
    }
    
    console.log(`Generating Excel file from ${products.length} MongoDB products`);
    
    // Load the Excel template to ensure consistent formatting
    let templateWorkbook;
    const formatTemplatePath = path.join(__dirname, 'format', 'B Test Website Prod Import May 3 2025.xlsx');
    
    if (fs.existsSync(formatTemplatePath)) {
      console.log('Using Excel format template for consistency');
      // Use template if it exists
      templateWorkbook = XLSX.readFile(formatTemplatePath);
      
      // Get the template headers to ensure exact column matching
      const worksheetName = templateWorkbook.SheetNames[0];
      const templateWorksheet = templateWorkbook.Sheets[worksheetName];
      const templateData = XLSX.utils.sheet_to_json(templateWorksheet, { header: 1 });
      const templateHeaders = templateData.length > 0 ? templateData[0] : [];
      
      console.log('Template has', templateHeaders.length, 'columns');
      
      // Format products to exactly match the template columns
      const formattedProducts = products.map(product => {
        // Convert Mongoose object to plain object
        const p = product.toObject ? product.toObject() : product;
        
        // Create object with only the columns from the template, in the same order
        const result = {};
        
        // Set each column from the template, with appropriate defaults
        templateHeaders.forEach(header => {
          switch(header) {
            case 'SKU':
              result[header] = p.sku || p.id || '';
              break;
            case 'post_title':
              result[header] = p.post_title || p.name || '';
              break;
            case 'post_excerpt':
              result[header] = p.post_excerpt || p.description || '';
              break;
            case 'tax:Country':
              result[header] = p['tax:Country'] || (p.country ? p.country.toUpperCase() : '');
              break;
            case 'tax:product_cat':
              result[header] = p['tax:product_cat'] || (p.category ? p.category.toUpperCase() : '');
              break;
            case 'tax:type':
              result[header] = p['tax:type'] || (p.type ? p.type.toUpperCase() : '');
              break;
            case 'ADD tax:wine_varietal':
              result[header] = p['tax:wine_varietal'] || (p.varietal ? p.varietal.toUpperCase() : '');
              break;
            case 'TAX:PRODUCT_BRAND':
              result[header] = p['tax:product_brand'] || (p.brand ? p.brand.toUpperCase() : '');
              break;
            case 'attribute:pa_color':
              result[header] = p['attribute:pa_color'] || '';
              break;
            case 'cost_price':
              result[header] = p.cost_price || (p.price ? parseFloat((p.price * 0.8).toFixed(2)) : 0);
              break;
            case 'regular_price':
              result[header] = p.regular_price || p.price || 0;
              break;
            case 'stock':
              result[header] = p.stock || p.stock_quantity || 0;
              break;
            case 'weight':
              result[header] = p.weight || '3 LB';
              break;
            case 'tax:product_tag':
              result[header] = p['tax:product_tag'] || '';
              break;
            case 'attribute:pa_product-count':
              result[header] = p['attribute:pa_product-count'] || '';
              break;
            case 'images':
              result[header] = p.images || p.image || '';
              break;
            case 'attribute:pa_product-volume':
              result[header] = p['attribute:pa_product-volume'] || (p.size ? p.size.toUpperCase().replace('ml', ' ML') : '750 ML');
              break;
            case 'tax:product_visibility':
              result[header] = p['tax:product_visibility'] || 'visible';
              break;
            case 'tax:product_type':
              result[header] = p['tax:product_type'] || 'simple';
              break;
            case 'purchase_note':
              result[header] = p.purchase_note || 'yes';
              break;
            case 'tax_status':
              result[header] = p.tax_status || 'taxable';
              break;
            case 'sold_individually':
              result[header] = p.sold_individually || 'no';
              break;
            case 'backorders':
              result[header] = p.backorders || 'no';
              break;
            case 'stock_status':
              result[header] = p.stock_status || 'instock';
              break;
            case 'visibility':
              result[header] = p.visibility || 'visible';
              break;
            case 'post_status':
              result[header] = p.post_status || 'publish';
              break;
            case 'comment_status':
              result[header] = p.comment_status || 'open';
              break;
            default:
              // For any unknown columns in the template, set empty string
              result[header] = '';
          }
        });
        
        // Add status fields for filtering, ONLY if they're in the template
        if (templateHeaders.includes('isHot')) {
          result['isHot'] = p.isHot || false;
        }
        if (templateHeaders.includes('isLimitedEdition')) {
          result['isLimitedEdition'] = p.isLimitedEdition || false;
        }
        if (templateHeaders.includes('isRecommended')) {
          result['isRecommended'] = p.isRecommended || false;
        }
        if (templateHeaders.includes('isSpecial')) {
          result['isSpecial'] = p.isSpecial || false;
        }
        if (templateHeaders.includes('isTrending')) {
          result['isTrending'] = p.isTrending || false;
        }
        
        return result;
      });
    
    // Create a new workbook in memory
    const workbook = XLSX.utils.book_new();
    
      // Convert formatted products array to worksheet
      const outputWorksheet = XLSX.utils.json_to_sheet(formattedProducts);
    
    // Add the worksheet to the workbook
      XLSX.utils.book_append_sheet(workbook, outputWorksheet, "Products");
    
    // Set headers for file download
    res.setHeader('Content-Disposition', 'attachment; filename=products.xlsx');
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    
    // Write directly to response stream
    const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
    res.send(excelBuffer);
    
    // Also update the file on disk to keep it in sync for future operations
    try {
      // Create a backup before updating the file
      await backupExcelFile();
      
      // Write the updated workbook to the file
      XLSX.writeFile(workbook, EXCEL_FILE_PATH);
      console.log(`Excel file on disk updated with ${products.length} products from MongoDB`);
    } catch (fileError) {
      // Log the error but don't fail the response since we already sent the Excel data
      console.error('Error updating Excel file on disk:', fileError);
      }
    } else {
      // Template not found - fall back to hardcoded columns
      console.log('Template file not found, using hardcoded columns');
      
      // Format products to match the expected columns (based on the template headers we retrieved)
      const formattedProducts = products.map(product => {
        // Convert Mongoose object to plain object
        const p = product.toObject ? product.toObject() : product;
        
        // Create a new object with only the desired fields in the desired order
        return {
          'SKU': p.sku || p.id,
          'post_title': p.post_title || p.name,
          'post_excerpt': p.post_excerpt || p.description,
          'tax:Country': p['tax:Country'] || (p.country ? p.country.toUpperCase() : ''),
          'tax:product_cat': p['tax:product_cat'] || (p.category ? p.category.toUpperCase() : ''),
          'tax:type': p['tax:type'] || (p.type ? p.type.toUpperCase() : ''),
          'ADD tax:wine_varietal': p['tax:wine_varietal'] || (p.varietal ? p.varietal.toUpperCase() : ''),
          'TAX:PRODUCT_BRAND': p['tax:product_brand'] || (p.brand ? p.brand.toUpperCase() : ''),
          'attribute:pa_color': p['attribute:pa_color'] || '',
          'cost_price': p.cost_price || (p.price ? parseFloat((p.price * 0.8).toFixed(2)) : 0),
          'regular_price': p.regular_price || p.price || 0,
          'stock': p.stock || p.stock_quantity || 0,
          'weight': p.weight || '3 LB',
          'tax:product_tag': p['tax:product_tag'] || '',
          'attribute:pa_product-count': p['attribute:pa_product-count'] || '',
          'images': p.images || p.image || '',
          'attribute:pa_product-volume': p['attribute:pa_product-volume'] || (p.size ? p.size.toUpperCase().replace('ml', ' ML') : '750 ML'),
          'tax:product_visibility': p['tax:product_visibility'] || 'visible',
          'tax:product_type': p['tax:product_type'] || 'simple',
          'purchase_note': p.purchase_note || 'yes',
          'tax_status': p.tax_status || 'taxable',
          'sold_individually': p.sold_individually || 'no',
          'backorders': p.backorders || 'no',
          'stock_status': p.stock_status || 'instock',
          'visibility': p.visibility || 'visible',
          'post_status': p.post_status || 'publish',
          'comment_status': p.comment_status || 'open'
        };
      });
      
      // Create a new workbook in memory
      const workbook = XLSX.utils.book_new();
      
      // Convert formatted products array to worksheet
      const outputWorksheet = XLSX.utils.json_to_sheet(formattedProducts);
      
      // Add the worksheet to the workbook
      XLSX.utils.book_append_sheet(workbook, outputWorksheet, "Products");
      
      // Set headers for file download
      res.setHeader('Content-Disposition', 'attachment; filename=products.xlsx');
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      
      // Write directly to response stream
      const excelBuffer = XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' });
      res.send(excelBuffer);
      
      // Also update the file on disk to keep it in sync for future operations
      try {
        // Create a backup before updating the file
        await backupExcelFile();
        
        // Write the updated workbook to the file
        XLSX.writeFile(workbook, EXCEL_FILE_PATH);
        console.log(`Excel file on disk updated with ${products.length} products from MongoDB`);
      } catch (fileError) {
        // Log the error but don't fail the response since we already sent the Excel data
        console.error('Error updating Excel file on disk:', fileError);
      }
    }
  } catch (error) {
    console.error('Error generating Excel file from MongoDB data:', error);
    res.status(500).json({ error: 'Failed to generate Excel file from database' });
  }
});

// Function to deduplicate and extract taxonomy data from products
function extractUniqueValues(products) {
  // Extract unique values - using only the specific fields used by the add/edit product form
  const categories = new Set();
  const brands = new Set();
  const countries = new Set();
  const varietals = new Set();
  const types = new Set();
  
  // Case-insensitive tracking to prevent duplicates with different capitalization
  const categoriesLower = new Set();
  const brandsLower = new Set();
  const countriesLower = new Set();
  const varietalsLower = new Set();
  const typesLower = new Set();
  
  products.forEach(product => {
    // Extract only from the primary field that the add/edit form uses
    if (product.category && product.category.trim()) {
      const category = product.category.trim();
      const categoryLower = category.toLowerCase();
      if (!categoriesLower.has(categoryLower)) {
        categories.add(category);
        categoriesLower.add(categoryLower);
      }
    }
    
    if (product.brand && product.brand.trim()) {
      const brand = product.brand.trim();
      const brandLower = brand.toLowerCase();
      if (!brandsLower.has(brandLower)) {
        brands.add(brand);
        brandsLower.add(brandLower);
      }
    }
    
    if (product.country && product.country.trim()) {
      const country = product.country.trim();
      const countryLower = country.toLowerCase();
      if (!countriesLower.has(countryLower)) {
        countries.add(country);
        countriesLower.add(countryLower);
      }
    }
    
    if (product.varietal && product.varietal.trim()) {
      const varietal = product.varietal.trim();
      const varietalLower = varietal.toLowerCase();
      if (!varietalsLower.has(varietalLower)) {
        varietals.add(varietal);
        varietalsLower.add(varietalLower);
      }
    }
    
    if (product.type && product.type.trim()) {
      const type = product.type.trim();
      const typeLower = type.toLowerCase();
      if (!typesLower.has(typeLower)) {
        types.add(type);
        typesLower.add(typeLower);
      }
    }
  });
  
  // Convert to arrays
  return {
    categories: Array.from(categories),
    brands: Array.from(brands),
    countries: Array.from(countries),
    varietals: Array.from(varietals),
    types: Array.from(types)
  };
}

// Extract and save unique values for categories, brands, countries, varietals, and types
app.get('/api/extract-taxonomy', async (req, res) => {
  try {
    // Read products from MongoDB
    const { Product } = require('./models');
    const products = await Product.find({});
    
    if (!products || products.length === 0) {
      return res.status(404).json({ error: 'No products found in MongoDB' });
    }
    
    // Extract unique values
    const { categories, brands, countries, varietals, types } = extractUniqueValues(products);
    
    // Save to taxonomy files
    const taxonomyDir = path.join(__dirname, 'public', 'taxonomy');
    if (!fs.existsSync(taxonomyDir)) {
      fs.mkdirSync(taxonomyDir, { recursive: true });
    }
    
    // Write each taxonomy to its own JSON file
    fs.writeFileSync(
      path.join(taxonomyDir, 'categories.json'), 
      JSON.stringify(categories, null, 2)
    );
    
    fs.writeFileSync(
      path.join(taxonomyDir, 'brands.json'), 
      JSON.stringify(brands, null, 2)
    );
    
    fs.writeFileSync(
      path.join(taxonomyDir, 'countries.json'), 
      JSON.stringify(countries, null, 2)
    );
    
    fs.writeFileSync(
      path.join(taxonomyDir, 'varietals.json'), 
      JSON.stringify(varietals, null, 2)
    );
    
    fs.writeFileSync(
      path.join(taxonomyDir, 'types.json'), 
      JSON.stringify(types, null, 2)
    );
    
    // Update MongoDB collections
    try {
      // Clear and update categories collection
      await updateTaxonomyCollection(Category, categories);
      
      // Clear and update brands collection
      await updateTaxonomyCollection(Brand, brands);
      
      // Clear and update countries collection
      await updateTaxonomyCollection(Country, countries);
      
      // Clear and update varietals collection
      await updateTaxonomyCollection(Varietal, varietals);
      
      // Clear and update types collection
      await updateTaxonomyCollection(Type, types);
    } catch (dbError) {
      console.error('Error updating MongoDB taxonomy collections:', dbError);
      // Continue even if MongoDB update fails
    }
    
    // Return success with counts
    res.json({
      success: true,
      counts: {
        categories: categories.length,
        brands: brands.length,
        countries: countries.length,
        varietals: varietals.length,
        types: types.length
      }
    });
  } catch (error) {
    console.error('Error extracting taxonomy:', error);
    res.status(500).json({ 
      error: 'Failed to extract taxonomy data',
      details: error.message
    });
  }
});

// Helper function to update a taxonomy collection with new values
async function updateTaxonomyCollection(Model, values) {
  try {
    // First, clean up existing duplicates in the database (case-insensitive)
    const existingItems = await Model.find({}, 'name');
    
    // Group items by lowercase name to find duplicates
    const existingMap = {};
    existingItems.forEach(item => {
      const lowerName = item.name.toLowerCase();
      if (!existingMap[lowerName]) {
        existingMap[lowerName] = [item._id];
      } else {
        existingMap[lowerName].push(item._id);
      }
    });
    
    // For each group of duplicates, keep only one (the first one)
    const duplicatePromises = [];
    Object.keys(existingMap).forEach(lowerName => {
      if (existingMap[lowerName].length > 1) {
        // Keep the first one, remove the rest
        const idsToRemove = existingMap[lowerName].slice(1);
        const removePromise = Model.deleteMany({ _id: { $in: idsToRemove } });
        duplicatePromises.push(removePromise);
      }
    });
    
    // Wait for all duplicate removal operations to complete
    if (duplicatePromises.length > 0) {
      await Promise.all(duplicatePromises);
      console.log(`Removed ${duplicatePromises.length} duplicate entries from ${Model.modelName}`);
    }
    
    // Now get the cleaned-up list of items
    const cleanedItems = await Model.find({}, 'name');
    const existingNames = new Set(cleanedItems.map(item => item.name.toLowerCase()));
    
    // Filter out values that already exist in the database (case-insensitive)
    const newValues = values.filter(name => {
      return !existingNames.has(name.toLowerCase());
    });
    
    // If there are new values to add
    if (newValues.length > 0) {
      // Add default values for required fields based on model
      const newDocuments = newValues.map(name => {
        // Start with basic document containing name
        const doc = { name };
        
        // Check for Brand model which needs special handling for required fields
        if (Model.modelName === 'Brand') {
          // Add default image field for Brand model to satisfy schema requirements
          doc.image = '/images/placeholder-brand.png';
          doc.link = '/shop?brand=' + encodeURIComponent(name);
          doc.active = true;
        }
        
        return doc;
      });
      
      try {
        // Insert many (only new values)
        await Model.insertMany(newDocuments);
        console.log(`Added ${newValues.length} new items to ${Model.modelName} collection`);
      } catch (insertError) {
        console.error(`Error inserting ${Model.modelName} items:`, insertError);
        
        // If bulk insert fails, try one-by-one with more detailed error reporting
        let successCount = 0;
        for (const doc of newDocuments) {
          try {
            const newDoc = new Model(doc);
            await newDoc.save();
            successCount++;
          } catch (singleInsertError) {
            console.error(`Failed to insert ${Model.modelName} '${doc.name}':`, singleInsertError.message);
          }
        }
        
        if (successCount > 0) {
          console.log(`Successfully added ${successCount} out of ${newValues.length} items to ${Model.modelName} collection`);
        }
      }
    } else {
      console.log(`No new items to add to ${Model.modelName} collection`);
    }
    
    return true;
  } catch (error) {
    console.error(`Error updating ${Model.modelName} collection:`, error);
    // Don't throw error so that other taxonomy collections can still be processed
    return false;
  }
}

// Get taxonomy data (updated to check MongoDB first, then fall back to JSON files)
app.get('/api/taxonomy/:type', async (req, res) => {
  try {
    const { type } = req.params;
    
    // Validate type parameter
    const validTypes = ['categories', 'brands', 'countries', 'varietals', 'types'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid taxonomy type' });
    }
    
    // Map type to model
    const modelMap = {
      'categories': Category,
      'brands': Brand,
      'countries': Country,
      'varietals': Varietal,
      'types': Type
    };
    
    // Get the model
    const Model = modelMap[type];
    
    let names = [];
    
    try {
      // Try to get data from MongoDB first
      const items = await Model.find({}).sort('name');
      names = items.map(item => item.name);
      
      if (names.length > 0) {
        // Return the unique, deduplicated names
        const uniqueNames = removeDuplicates(names);
        return res.json(uniqueNames);
      }
    } catch (dbError) {
      console.error(`Error fetching ${type} from MongoDB:`, dbError);
      // Fall back to file system if MongoDB fails
    }
    
    // Fall back to JSON file if MongoDB is empty or fails
    const filePath = path.join(__dirname, 'public', 'taxonomy', `${type}.json`);
    
    // If file doesn't exist yet, return empty array
    if (!fs.existsSync(filePath)) {
      return res.json([]);
    }
    
    // Read taxonomy data from file
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    
    // Deduplicate data before returning
    const uniqueData = removeDuplicates(data);
    res.json(uniqueData);
  } catch (error) {
    console.error(`Error fetching taxonomy data:`, error);
    res.status(500).json({ error: 'Failed to fetch taxonomy data' });
  }
});

// Helper function to remove duplicates (case-insensitive)
function removeDuplicates(arr) {
  const seen = new Map();
  return arr.filter(item => {
    if (!item) return false;
    
    const itemLower = typeof item === 'string' ? item.toLowerCase() : String(item).toLowerCase();
    if (seen.has(itemLower)) {
      return false;
    }
    seen.set(itemLower, true);
    return true;
  });
}

// Function to clean up duplicates in all taxonomy collections
async function cleanupTaxonomyDuplicates() {
  const collections = [
    { name: 'categories', model: Category },
    { name: 'brands', model: Brand },
    { name: 'countries', model: Country },
    { name: 'varietals', model: Varietal },
    { name: 'types', model: Type }
  ];

  for (const { name, model } of collections) {
    try {
      console.log(`Cleaning up duplicates in ${name} collection...`);
      
      // First, clean up duplicates
      await cleanupCollectionDuplicates(model);
      
      // Then, sync with JSON files to ensure consistency
      const jsonPath = path.join(__dirname, 'public', 'taxonomy', `${name}.json`);
      if (fs.existsSync(jsonPath)) {
        try {
          const jsonData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
          
          // Create a Set of lowercase names from the JSON file for efficient lookup
          const jsonNamesLower = new Set(jsonData.map(item => 
            typeof item === 'string' ? item.toLowerCase().trim() : String(item).toLowerCase().trim()
          ));
          
          // Get all items from the database
          const dbItems = await model.find({});
          
          // Find items in DB that aren't in the JSON file (orphaned entries)
          const orphanedItems = dbItems.filter(item => 
            !jsonNamesLower.has(item.name.toLowerCase().trim())
          );
          
          if (orphanedItems.length > 0) {
            const orphanedIds = orphanedItems.map(item => item._id);
            const result = await model.deleteMany({ _id: { $in: orphanedIds } });
            console.log(`Removed ${result.deletedCount} orphaned entries from ${model.modelName} collection that were not in ${name}.json`);
          }
        } catch (jsonError) {
          console.error(`Error syncing ${name} collection with JSON file:`, jsonError);
        }
      }
    } catch (error) {
      console.error(`Error cleaning up ${name} collection:`, error);
    }
  }
}

// Function to clean up duplicates in a single collection
async function cleanupCollectionDuplicates(Model) {
  try {
    // Get all items
    const allItems = await Model.find({});
    
    if (allItems.length === 0) {
      return; // No items to process
    }
    
    // Group items by their lowercase name
    const itemsByLowerName = {};
    
    allItems.forEach(item => {
      const lowerName = item.name.toLowerCase().trim();
      if (!itemsByLowerName[lowerName]) {
        itemsByLowerName[lowerName] = [];
      }
      itemsByLowerName[lowerName].push(item);
    });
    
    // Find duplicates (any items where there are more than one with the same lowercase name)
    const duplicateGroups = Object.values(itemsByLowerName).filter(group => group.length > 1);
    
    // No duplicates found
    if (duplicateGroups.length === 0) {
      return;
    }
    
    let totalDuplicatesRemoved = 0;
    
    // For each group of duplicates, keep the first one and remove the rest
    for (const group of duplicateGroups) {
      // Keep the first item
      const [keeper, ...duplicates] = group;
      
      // Get IDs of duplicates to remove
      const duplicateIds = duplicates.map(dup => dup._id);
      
      // Remove duplicates
      const result = await Model.deleteMany({ _id: { $in: duplicateIds } });
      
      totalDuplicatesRemoved += result.deletedCount;
    }
    
    if (totalDuplicatesRemoved > 0) {
      console.log(`Removed ${totalDuplicatesRemoved} duplicates from ${Model.modelName} collection`);
    }
  } catch (error) {
    console.error(`Error cleaning up duplicates:`, error);
    throw error;
  }
}

// Add a new taxonomy item
app.post('/api/taxonomy/:type', authenticateAdmin, async (req, res) => {
  try {
    const { type } = req.params;
    const { name } = req.body;
    
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required and must be a non-empty string' });
    }
    
    // Validate type parameter
    const validTypes = ['categories', 'brands', 'countries', 'varietals', 'types'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid taxonomy type' });
    }
    
    // Map type to model
    const modelMap = {
      'categories': Category,
      'brands': Brand,
      'countries': Country,
      'varietals': Varietal,
      'types': Type
    };
    
    // Get the model
    const Model = modelMap[type];
    
    // Check if the item already exists (case-insensitive)
    const existingItems = await Model.find({ name: { $regex: new RegExp(`^${name}$`, 'i') } });
    
    if (existingItems.length > 0) {
      return res.status(409).json({ error: 'Item already exists' });
    }
    
    // Create and save the new item
    let itemData = { name: name.trim() };
    
    // Handle special case for Brand model which requires image field
    if (type === 'brands') {
      itemData.image = '/images/brand-placeholder.jpg'; // Default placeholder image for taxonomy-added brands
    }
    
    const newItem = new Model(itemData);
    await newItem.save();
    
    // Also update the JSON file
    const filePath = path.join(__dirname, 'public', 'taxonomy', `${type}.json`);
    let currentItems = [];
    
    // Read existing items if file exists
    if (fs.existsSync(filePath)) {
      currentItems = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    }
    
    // Add new item to array and remove duplicates
    currentItems.push(name.trim());
    const uniqueItems = removeDuplicates(currentItems);
    
    // Write updated array back to file
    fs.writeFileSync(filePath, JSON.stringify(uniqueItems, null, 2));
    
    res.status(201).json({ 
      success: true, 
      message: `Added new ${type.slice(0, -1)} successfully`,
      item: newItem 
    });
  } catch (error) {
    console.error(`Error adding taxonomy item:`, error);
    res.status(500).json({ error: 'Failed to add taxonomy item', details: error.message });
  }
});

// Delete a taxonomy item (only if no products are using it)
app.delete('/api/taxonomy/:type/:name', authenticateAdmin, async (req, res) => {
  try {
    const { type, name } = req.params;
    
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Name is required and must be a non-empty string' });
    }
    
    // Validate type parameter
    const validTypes = ['categories', 'brands', 'countries', 'varietals', 'types'];
    if (!validTypes.includes(type)) {
      return res.status(400).json({ error: 'Invalid taxonomy type' });
    }
    
    // Map type to model and product field
    const modelMap = {
      'categories': { model: Category, field: 'category', altField: 'tax:product_cat' },
      'brands': { model: Brand, field: 'brand', altField: 'tax:product_brand' },
      'countries': { model: Country, field: 'country', altField: 'tax:Country' },
      'varietals': { model: Varietal, field: 'varietal', altField: 'tax:wine_varietal' },
      'types': { model: Type, field: 'type', altField: 'tax:product_type' }
    };
    
    // Get model and field info
    const { model: Model, field, altField } = modelMap[type];
    
    // Check if the item exists
    const existingItem = await Model.findOne({ 
      name: { $regex: new RegExp(`^${name}$`, 'i') } 
    });
    
    if (!existingItem) {
      return res.status(404).json({ error: 'Taxonomy item not found' });
    }
    
    // Create case-insensitive regex for MongoDB query
    const itemNameRegex = new RegExp(`^${name}$`, 'i');
    
    // PRIMARY CHECK: Check if any products in MongoDB are using this taxonomy
    const { Product } = require('./models');
    
    // Build query to check both primary and alternative fields
    const query = {
      $or: [
        { [field]: itemNameRegex },
        { [altField]: itemNameRegex }
      ]
    };
    
    const mongoProducts = await Product.find(query).limit(5);
    
    if (mongoProducts.length > 0) {
      return res.status(409).json({ 
        error: `Cannot delete this ${type.slice(0, -1)} because ${mongoProducts.length} products are using it`,
        count: mongoProducts.length,
        products: mongoProducts.map(p => ({ 
          id: p.id, 
          name: p.name
        }))
      });
    }
    
    // SECONDARY CHECK: Also check Excel file as a backup
    // Read products from Excel to double-check if any are using this taxonomy item
    const excelProducts = readProductsFromExcel();
    
    // Check if any products are using this taxonomy item (case-insensitive)
    const itemNameLower = name.toLowerCase().trim();
    const productsUsingItem = excelProducts.filter(product => {
      const fieldValue = product[field]?.toLowerCase().trim() || '';
      const altFieldValue = product[altField]?.toLowerCase().trim() || '';
      return fieldValue === itemNameLower || altFieldValue === itemNameLower;
    });
    
    if (productsUsingItem.length > 0) {
      // Since we didn't find these products in MongoDB but they exist in Excel,
      // let's log a warning about data inconsistency
      console.warn(`Data inconsistency: Products found in Excel but not in MongoDB using ${type} "${name}"`);
      
      return res.status(409).json({ 
        error: `Cannot delete this ${type.slice(0, -1)} because ${productsUsingItem.length} products are using it in Excel file`,
        count: productsUsingItem.length,
        products: productsUsingItem.map(p => ({ 
          id: p.id || p.ID, 
          name: p.name || p.post_title
        })).slice(0, 5) // Return info about first 5 products using this item
      });
    }
    
    // Delete the item from the database
    await Model.deleteOne({ _id: existingItem._id });
    
    // Also update the JSON file
    const filePath = path.join(__dirname, 'public', 'taxonomy', `${type}.json`);
    if (fs.existsSync(filePath)) {
      let currentItems = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      
      // Filter out the item (case-insensitive)
      currentItems = currentItems.filter(item => 
        item.toLowerCase().trim() !== itemNameLower
      );
      
      // Write updated array back to file
      fs.writeFileSync(filePath, JSON.stringify(currentItems, null, 2));
    }
    
    res.json({ 
      success: true, 
      message: `Successfully deleted ${type.slice(0, -1)}: ${name}`
    });
  } catch (error) {
    console.error(`Error deleting taxonomy item:`, error);
    res.status(500).json({ error: 'Failed to delete taxonomy item', details: error.message });
  }
});

// Get list of backup files
app.get('/api/backups', authenticateAdmin, async (req, res) => {
  try {
    // Get backups from MinIO S3 instead of local folder
    const files = await listBackupsFromS3();
    res.json({ backups: files });
  } catch (error) {
    console.error('Error getting backup files from S3:', error);
    res.status(500).json({ error: 'Failed to get backup files from S3' });
  }
});

// Download a specific backup file
app.get('/api/backups/download/:filename', authenticateAdmin, async (req, res) => {
  try {
    const filename = req.params.filename;
    
    // Validate filename to prevent attacks
    if (!filename.match(/^products-backup-[\d-TZ]+\.xlsx$/)) {
      return res.status(400).json({ error: 'Invalid backup filename' });
    }
    
    try {
      // Get the file from MinIO S3
      const fileData = await getBackupFromS3(filename);
      
      // Set headers for file download
      res.setHeader('Content-Disposition', `attachment; filename=${filename}`);
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      
      // Send the file data
      res.send(fileData);
    } catch (error) {
      if (error.name === 'NoSuchKey') {
        return res.status(404).json({ error: 'Backup file not found in S3' });
      }
      throw error;
    }
  } catch (error) {
    console.error('Error downloading backup file from S3:', error);
    res.status(500).json({ error: 'Failed to download backup file from S3' });
  }
});

// Super Admin Authentication Route
app.post('/api/super-admin/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username and password are required' 
      });
    }

    console.log(`Super Admin login attempt with identifier: ${username}`);
    
    // Declare admin variable to store the result
    let admin = null;
    
    // First try direct email lookup (most likely case for email login)
    // Use a case-insensitive query for emails
    admin = await Admin.findOne({
      email: { $regex: new RegExp(`^${username}$`, 'i') },
      role: 'superadmin' // Only look for superadmins
    });
    
    // Log result of email lookup
    if (admin) {
      console.log(`Found superadmin by email: ${admin.email}, username: ${admin.username}, role: ${admin.role}`);
    } else {
      console.log(`No superadmin found with email: ${username}, trying username lookup`);
      
      // If not found by email, try username
      admin = await Admin.findOne({ 
        username: username,
        role: 'superadmin' // Only look for superadmins
      });
      
      if (admin) {
        console.log(`Found superadmin by username: ${admin.username}, email: ${admin.email}, role: ${admin.role}`);
      } else {
        console.log(`No superadmin found with username: ${username}`);
      }
    }

    // Check if admin exists
    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(403).json({ 
        success: false, 
        message: 'Account is inactive. Please contact support.' 
      });
    }

    // Verify password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check if 2FA is enabled and verified
    if (admin.twoFactorEnabled && admin.twoFactorVerified) {
      // For authenticator app method
      if (admin.twoFactorMethod === 'authenticator' && admin.totpEnabled) {
        // Return response requiring authenticator verification
        return res.json({
          success: true,
          requiresTwoFactor: true,
          twoFactorMethod: 'authenticator',
          message: 'Please enter the code from your authenticator app',
          email: admin.email,
          emailMasked: admin.email.replace(/(.{2})(.*)(?=@)/, function(gp1, gp2, gp3) { return gp2 + "*".repeat(gp3.length); })
        });
      } else {
        // Email-based 2FA is the default or fallback method
        // Generate 2FA verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        const verificationExpires = new Date();
        verificationExpires.setMinutes(verificationExpires.getMinutes() + 10); // 10 minutes expiry
        
        // Save to admin record
        admin.twoFactorCode = verificationCode;
        admin.twoFactorCodeExpires = verificationExpires;
        await admin.save();
        
        // Send verification email
        const { sendTwoFactorVerificationEmail } = require('./services/adminEmailService');
        await sendTwoFactorVerificationEmail(admin.email, verificationCode);
        
        // Return response requiring 2FA verification
        return res.json({
          success: true,
          requiresTwoFactor: true,
          twoFactorMethod: 'email',
          message: 'Please check your email for the verification code',
          email: admin.email,
          emailMasked: admin.email.replace(/(.{2})(.*)(?=@)/, function(gp1, gp2, gp3) { return gp2 + "*".repeat(gp3.length); })
        });
      }
    }

    // If 2FA is not enabled, proceed with normal login
    // Update last login time
    admin.lastLogin = new Date();
    await admin.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Set cookie
    res.cookie('adminToken', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });

    // Return success
    res.json({
      success: true,
      message: 'Login successful',
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        lastLogin: admin.lastLogin,
        role: admin.role // Include role in the response
      }
    });
  } catch (error) {
    console.error('Super Admin login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
});

// Admin Authentication Routes
app.post('/api/admin/login', verifyCaptcha, async (req, res) => {
  try {
    const { username, password } = req.body;

    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Username and password are required' 
      });
    }

    console.log(`Admin login attempt with identifier: ${username}`);
    
    // Declare admin variable to store the result
    let admin = null;
    
    // First try direct email lookup (most likely case for email login)
    // Use a case-insensitive query for emails
    admin = await Admin.findOne({
      email: { $regex: new RegExp(`^${username}$`, 'i') },
      role: 'admin' // Only look for regular admins
    });
    
    // Log result of email lookup
    if (admin) {
      console.log(`Found admin by email: ${admin.email}, username: ${admin.username}, role: ${admin.role}`);
    } else {
      console.log(`No admin found with email: ${username}, trying username lookup`);
      
      // If not found by email, try username
      admin = await Admin.findOne({
        username: username,
        role: 'admin' // Only look for regular admins
      });
      
      if (admin) {
        console.log(`Found admin by username: ${admin.username}, email: ${admin.email}, role: ${admin.role}`);
      } else {
        console.log(`No admin found with username: ${username}`);
      }
    }

    // Check if admin exists
    if (!admin) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check if admin is active
    if (!admin.isActive) {
      return res.status(403).json({ 
        success: false, 
        message: 'Account is inactive. Please contact support.' 
      });
    }

    // Verify password
    const isMatch = await admin.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Invalid credentials' 
      });
    }

    // Check if 2FA is enabled and verified
    if (admin.twoFactorEnabled && admin.twoFactorVerified) {
      // For authenticator app method
      if (admin.twoFactorMethod === 'authenticator' && admin.totpEnabled) {
        // Return response requiring authenticator verification
        return res.json({
          success: true,
          requiresTwoFactor: true,
          twoFactorMethod: 'authenticator',
          message: 'Please enter the code from your authenticator app',
          email: admin.email,
          emailMasked: admin.email.replace(/(.{2})(.*)(?=@)/, function(gp1, gp2, gp3) { return gp2 + "*".repeat(gp3.length); })
        });
      } else {
        // Email-based 2FA is the default or fallback method
        // Generate 2FA verification code
        const verificationCode = Math.floor(100000 + Math.random() * 900000).toString();
        const verificationExpires = new Date();
        verificationExpires.setMinutes(verificationExpires.getMinutes() + 10); // 10 minutes expiry
        
        // Save to admin record
        admin.twoFactorCode = verificationCode;
        admin.twoFactorCodeExpires = verificationExpires;
        await admin.save();
        
        // Send verification email
        const { sendTwoFactorVerificationEmail } = require('./services/adminEmailService');
        await sendTwoFactorVerificationEmail(admin.email, verificationCode);
        
        // Return response requiring 2FA verification
        return res.json({
          success: true,
          requiresTwoFactor: true,
          twoFactorMethod: 'email',
          message: 'Please check your email for the verification code',
          email: admin.email,
          emailMasked: admin.email.replace(/(.{2})(.*)(?=@)/, function(gp1, gp2, gp3) { return gp2 + "*".repeat(gp3.length); })
        });
      }
    }

    // If 2FA is not enabled, proceed with normal login
    // Update last login time
    admin.lastLogin = new Date();
    await admin.save();

    // Generate JWT token
    const token = jwt.sign(
      { id: admin._id, username: admin.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    );

    // Set cookie
    res.cookie('adminToken', token, {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000, // 24 hours
      sameSite: 'strict',
      secure: process.env.NODE_ENV === 'production'
    });

    // Return success
    res.json({
      success: true,
      message: 'Login successful',
      admin: {
        id: admin._id,
        username: admin.username,
        email: admin.email,
        lastLogin: admin.lastLogin,
        role: admin.role // Include role in the response
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Server error during login' 
    });
  }
});

// Logout route
app.post('/api/admin/logout', (req, res) => {
  res.clearCookie('adminToken');
  res.json({ success: true, message: 'Logged out successfully' });
});

// Check authentication status
app.get('/api/admin/me', authenticateAdmin, (req, res) => {
  res.json({ 
    success: true, 
    admin: {
      id: req.admin._id,
      username: req.admin.username,
      email: req.admin.email,
      lastLogin: req.admin.lastLogin,
      role: req.admin.role,
      twoFactorEnabled: req.admin.twoFactorEnabled || false,
      twoFactorVerified: req.admin.twoFactorVerified || false,
      twoFactorMethod: req.admin.twoFactorMethod || null,
      totpEnabled: req.admin.totpEnabled || false
    }
  });
});

// User Authentication Routes

// Register User
app.post('/api/users/register', validateRegistration, verifyCaptcha, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Check if email already exists (ignore username duplication)
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'Registration failed - email already exists',
        errors: [
          { field: 'email', message: `This email "${email}" already exists. Please use a different email or login to your account.` }
        ]
      });
    }
    
    // Create new user
    const user = new User({
      username,
      email,
      password
    });
    
    // Save user to database
    await user.save();
    
    // Create JWT token
    const token = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Set cookie with token
    res.cookie('userToken', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    
    // Remove password from response
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      state: user.state,
      country: user.country,
      postalCode: user.postalCode,
      createdAt: user.createdAt
    };
    
    // Send success response
    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Error registering user',
      error: error.message
    });
  }
});

// Login User
app.post('/api/users/login', validateLogin, verifyCaptcha, async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // Find user by username or email
    const user = await User.findOne({
      $or: [
        { username: username || '' },
        { email: email || username || '' } // If username is provided but no email, try it as email too
      ]
    });
    
    // Check if user exists
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication failed: User not found',
        errors: [
          { field: 'username', message: 'This username or email does not exist in our records. Please check your credentials or register for a new account.' }
        ]
      });
    }
    
    // Check if user is active
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Account deactivated',
        errors: [
          { field: 'username', message: 'Your account has been deactivated by an administrator. Please contact support for assistance.' }
        ]
      });
    }
    
    // Check if password is correct
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ 
        success: false, 
        message: 'Authentication failed: Incorrect password',
        errors: [
          { field: 'password', message: 'The password you entered is incorrect. Please try again or reset your password.' }
        ]
      });
    }
    
    // Create JWT token
    const token = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Set cookie with token
    res.cookie('userToken', token, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    
    // Remove password from response
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      state: user.state,
      country: user.country,
      postalCode: user.postalCode,
      createdAt: user.createdAt
    };
    
    // Send success response
    res.status(200).json({
      success: true,
      message: 'Login successful',
      user: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging in',
      error: error.message
    });
  }
});

// Logout User
app.post('/api/users/logout', (req, res) => {
  try {
    // Clear cookie
    res.clearCookie('userToken');
    
    // Send success response
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      message: 'Error logging out',
      error: error.message
    });
  }
});

// Check User Authentication
app.get('/api/users/check-auth', authenticateUser, (req, res) => {
  try {
    // User is authenticated if middleware passes
    const userResponse = {
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      phone: req.user.phone,
      address: req.user.address,
      city: req.user.city,
      state: req.user.state,
      country: req.user.country,
      postalCode: req.user.postalCode,
      isActive: req.user.isActive,
      createdAt: req.user.createdAt
    };
    
    // Send success response
    res.status(200).json({
      success: true,
      message: 'User is authenticated',
      user: userResponse
    });
  } catch (error) {
    console.error('Check auth error:', error);
    res.status(500).json({
      success: false,
      message: 'Error checking authentication',
      error: error.message
    });
  }
});

// Get User Profile
app.get('/api/users/profile', authenticateUser, (req, res) => {
  try {
    // Get user data (excluding password)
    const userResponse = {
      _id: req.user._id,
      username: req.user.username,
      email: req.user.email,
      phone: req.user.phone,
      address: req.user.address,
      city: req.user.city,
      state: req.user.state,
      country: req.user.country,
      postalCode: req.user.postalCode,
      isActive: req.user.isActive,
      createdAt: req.user.createdAt
    };
    
    // Send success response
    res.status(200).json({
      success: true,
      user: userResponse
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Error getting user profile',
      error: error.message
    });
  }
});

// Update User Contact Information
app.put('/api/users/contact-info', authenticateUser, async (req, res) => {
  try {
    const { phone, address, city, state, country, postalCode } = req.body;
    const userId = req.user.id;

    // Update user contact information
    const updatedUser = await User.findByIdAndUpdate(
      userId,
      {
        $set: {
          phone,
          address,
          city,
          state,
          country,
          postalCode
        }
      },
      { new: true, runValidators: true }
    );

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Prepare response (exclude password)
    const userResponse = {
      _id: updatedUser._id,
      username: updatedUser.username,
      email: updatedUser.email,
      phone: updatedUser.phone,
      address: updatedUser.address,
      city: updatedUser.city,
      state: updatedUser.state,
      country: updatedUser.country,
      postalCode: updatedUser.postalCode,
      createdAt: updatedUser.createdAt
    };

    res.status(200).json({
      success: true,
      message: 'Contact information updated successfully',
      user: userResponse
    });
  } catch (error) {
    console.error('Update contact info error:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating contact information',
      error: error.message
    });
  }
});

// Google Login
app.post('/api/users/google-login', async (req, res) => {
  try {
    const { token } = req.body;
    
    // Verify Google token
    const { OAuth2Client } = require('google-auth-library');
    const client = new OAuth2Client('827334450514-oi8vu33pj2f6v2htus8bgl0n4nrma79r.apps.googleusercontent.com');
    
    const ticket = await client.verifyIdToken({
      idToken: token,
      audience: '827334450514-oi8vu33pj2f6v2htus8bgl0n4nrma79r.apps.googleusercontent.com'
    });
    
    const payload = ticket.getPayload();
    const { email, name, sub: googleId } = payload;
    
    // Check if user already exists
    let user = await User.findOne({ email });
    
    if (!user) {
      // Create a new user
      // Generate a random username based on the name
      const baseUsername = name.toLowerCase().replace(/\s+/g, '');
      const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4-digit number
      const username = `${baseUsername}${randomSuffix}`;
      
      // Generate a random password
      const passwordChars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';
      let password = '';
      for (let i = 0; i < 16; i++) {
        password += passwordChars.charAt(Math.floor(Math.random() * passwordChars.length));
      }
      
      user = new User({
        username,
        email,
        password,
        googleId
      });
      
      await user.save();
    } else if (!user.googleId) {
      // Update existing user with Google ID
      user.googleId = googleId;
      await user.save();
    }
    
    // Check if user is active
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Account deactivated',
        errors: [
          { field: 'email', message: 'Your account has been deactivated by an administrator. Please contact support for assistance.' }
        ]
      });
    }
    
    // Create JWT token
    const jwtToken = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Set cookie with token
    res.cookie('userToken', jwtToken, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    
    // Remove password from response
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      state: user.state,
      country: user.country,
      postalCode: user.postalCode,
      createdAt: user.createdAt
    };
    
    // Send success response
    res.status(200).json({
      success: true,
      message: 'Google login successful',
      user: userResponse
    });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(500).json({
      success: false,
      message: 'Error with Google login',
      error: error.message
    });
  }
});

// Cart API Endpoints
// Get user's cart
app.get('/api/cart', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the cart for this user
    let cart = await Cart.findOne({ userId });

    // If no cart exists yet, return an empty cart
    if (!cart) {
      return res.status(200).json({
        success: true,
        cart: { items: [], userId }
      });
    }

    res.status(200).json({
      success: true,
      cart
    });
  } catch (error) {
    console.error('Error fetching cart:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching cart',
      error: error.message
    });
  }
});

// Update cart (replace entire cart)
app.post('/api/cart', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid cart data. Items should be an array.'
      });
    }

    // Find and update cart or create a new one
    let cart = await Cart.findOne({ userId });

    if (!cart) {
      cart = new Cart({ userId, items });
    } else {
      cart.items = items;
    }

    await cart.save();

    res.status(200).json({
      success: true,
      cart
    });
  } catch (error) {
    console.error('Error updating cart:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating cart',
      error: error.message
    });
  }
});

// Add item to cart
app.post('/api/cart/items', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const item = req.body;

    if (!item.productId || !item.name || !item.price || !item.quantity) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item data. Required fields: productId, name, price, quantity.'
      });
    }

    // Find cart or create a new one
    let cart = await Cart.findOne({ userId });
    if (!cart) {
      cart = new Cart({ userId, items: [item] });
    } else {
      // Check if item already exists
      const existingItemIndex = cart.items.findIndex(i => i.productId === item.productId);
      
      if (existingItemIndex !== -1) {
        // Update existing item quantity
        cart.items[existingItemIndex].quantity += item.quantity;
      } else {
        // Add new item to cart
        cart.items.push(item);
      }
    }

    await cart.save();

    res.status(200).json({
      success: true,
      cart
    });
  } catch (error) {
    console.error('Error adding item to cart:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding item to cart',
      error: error.message
    });
  }
});

// Update cart item quantity
app.put('/api/cart/items/:productId', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Invalid quantity. Must be greater than 0.'
      });
    }

    // Find the cart
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // Find the item
    const itemIndex = cart.items.findIndex(item => item.productId === productId);
    if (itemIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Item not found in cart'
      });
    }

    // Update the quantity
    cart.items[itemIndex].quantity = quantity;
    await cart.save();

    res.status(200).json({
      success: true,
      cart
    });
  } catch (error) {
    console.error('Error updating cart item:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating cart item',
      error: error.message
    });
  }
});

// Remove item from cart
app.delete('/api/cart/items/:productId', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    // Find the cart
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(404).json({
        success: false,
        message: 'Cart not found'
      });
    }

    // Remove the item
    cart.items = cart.items.filter(item => item.productId !== productId);
    await cart.save();

    res.status(200).json({
      success: true,
      cart
    });
  } catch (error) {
    console.error('Error removing item from cart:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing item from cart',
      error: error.message
    });
  }
});

// Clear cart
app.delete('/api/cart', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the cart
    const cart = await Cart.findOne({ userId });
    if (!cart) {
      return res.status(200).json({
        success: true,
        message: 'Cart is already empty'
      });
    }

    // Clear the items
    cart.items = [];
    await cart.save();

    res.status(200).json({
      success: true,
      cart
    });
  } catch (error) {
    console.error('Error clearing cart:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing cart',
      error: error.message
    });
  }
});

// Wishlist API Endpoints
// Get user's wishlist
app.get('/api/wishlist', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the wishlist for this user
    let wishlist = await Wishlist.findOne({ userId });

    // If no wishlist exists yet, return an empty wishlist
    if (!wishlist) {
      return res.status(200).json({
        success: true,
        wishlist: { items: [], userId }
      });
    }

    res.status(200).json({
      success: true,
      wishlist
    });
  } catch (error) {
    console.error('Error fetching wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching wishlist',
      error: error.message
    });
  }
});

// Update wishlist (replace entire wishlist)
app.post('/api/wishlist', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const { items } = req.body;

    if (!Array.isArray(items)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid wishlist data. Items should be an array.'
      });
    }

    // Find and update wishlist or create a new one
    let wishlist = await Wishlist.findOne({ userId });

    if (!wishlist) {
      wishlist = new Wishlist({ userId, items });
    } else {
      wishlist.items = items;
    }

    await wishlist.save();

    res.status(200).json({
      success: true,
      wishlist
    });
  } catch (error) {
    console.error('Error updating wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating wishlist',
      error: error.message
    });
  }
});

// Add item to wishlist
app.post('/api/wishlist/items', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const item = req.body;

    if (!item.productId || !item.name || !item.price) {
      return res.status(400).json({
        success: false,
        message: 'Invalid item data. Required fields: productId, name, price.'
      });
    }

    // Find wishlist or create a new one
    let wishlist = await Wishlist.findOne({ userId });
    if (!wishlist) {
      wishlist = new Wishlist({ userId, items: [item] });
    } else {
      // Check if item already exists
      const existingItemIndex = wishlist.items.findIndex(i => i.productId === item.productId);
      
      if (existingItemIndex === -1) {
        // Only add if not already in wishlist
        wishlist.items.push(item);
      } else {
        // Item already exists, return success without modifying
        return res.status(200).json({
          success: true,
          message: 'Item already in wishlist',
          wishlist
        });
      }
    }

    await wishlist.save();

    res.status(200).json({
      success: true,
      wishlist
    });
  } catch (error) {
    console.error('Error adding item to wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding item to wishlist',
      error: error.message
    });
  }
});

// Remove item from wishlist
app.delete('/api/wishlist/items/:productId', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const { productId } = req.params;

    // Find the wishlist
    const wishlist = await Wishlist.findOne({ userId });
    if (!wishlist) {
      return res.status(404).json({
        success: false,
        message: 'Wishlist not found'
      });
    }

    // Remove the item
    wishlist.items = wishlist.items.filter(item => item.productId !== productId);
    await wishlist.save();

    res.status(200).json({
      success: true,
      wishlist
    });
  } catch (error) {
    console.error('Error removing item from wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error removing item from wishlist',
      error: error.message
    });
  }
});

// Clear wishlist
app.delete('/api/wishlist', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;

    // Find the wishlist
    const wishlist = await Wishlist.findOne({ userId });
    if (!wishlist) {
      return res.status(200).json({
        success: true,
        message: 'Wishlist is already empty'
      });
    }

    // Clear the items
    wishlist.items = [];
    await wishlist.save();

    res.status(200).json({
      success: true,
      wishlist
    });
  } catch (error) {
    console.error('Error clearing wishlist:', error);
    res.status(500).json({
      success: false,
      message: 'Error clearing wishlist',
      error: error.message
    });
  }
});

// Order API Endpoints
// Create a new order (works for both logged-in and guest users)
app.post('/api/orders', verifyCaptcha, async (req, res) => {
  try {
    const orderData = req.body;
    
    // Validate required fields
    if (!orderData.items || !orderData.items.length) {
      return res.status(400).json({
        success: false,
        message: 'Order must contain at least one item'
      });
    }

    if (!orderData.customerInfo) {
      return res.status(400).json({
        success: false,
        message: 'Customer information is required'
      });
    }

    // Check stock availability before creating order
    try {
      const { Product } = require('./models');
      const mongoProducts = await Product.find({});
      
      for (const item of orderData.items) {
        const product = mongoProducts.find(p => String(p.id).trim() === String(item.productId).trim());

        if (!product) {
          return res.status(400).json({
            success: false,
            message: `Product ${item.name} not found`
          });
        }

        const currentStock = parseInt(product.stock || 0);
        if (currentStock < item.quantity) {
          return res.status(400).json({
            success: false,
            message: `Sorry, ${item.name} is out of stock. Only ${currentStock} units available.`
          });
        }
      }
    } catch (error) {
      console.error('Error checking product stock in MongoDB:', error);
      return res.status(500).json({
        success: false,
        message: 'Error checking product stock'
      });
    }

    // Set userType based on authentication
    if (req.cookies && req.cookies.userToken) {
      try {
        // Verify token
        const decoded = jwt.verify(req.cookies.userToken, JWT_SECRET);
        // Set as registered user
        orderData.userType = 'registered';
        orderData.userId = decoded.id;
      } catch (error) {
        // Token invalid, treat as guest
        orderData.userType = 'guest';
      }
    } else {
      // No token, treat as guest
      orderData.userType = 'guest';
    }

    // Create the order
    const order = new Order(orderData);
    await order.save();

    // Update stock for each item in the order
    const { Product } = require('./models');
    
    for (const item of orderData.items) {
      try {
        // Find and update the product in MongoDB
        const result = await Product.findOneAndUpdate(
          { id: item.productId },
          { $inc: { stock: -item.quantity } },
          { new: true }
        );
        
        console.log(`Updated stock for product ID ${item.productId}, new stock: ${result.stock}`);
        
        // Create notifications for low or out of stock
        if (result.stock === 0) {
          // Create admin notification for out of stock product
          const outOfStockNotification = new AdminNotification({
            title: 'Product Out of Stock',
            message: `${result.name} is now out of stock.`,
            type: 'out_of_stock',
            orderId: order.orderId,
            productId: result.id,
            orderStatus: order.status
          });
          await outOfStockNotification.save();
          
          // Update stock status in MongoDB
          await Product.findOneAndUpdate(
            { id: item.productId },
            { stock_status: 'outofstock' }
          );
        } else if (result.stock < 5) {
          // Create admin notification for low stock product
          const lowStockNotification = new AdminNotification({
            title: 'Product Low Stock',
            message: `${result.name} is running low on stock (${result.stock} remaining).`,
            type: 'low_stock',
            orderId: order.orderId,
            productId: result.id,
            orderStatus: order.status
          });
          await lowStockNotification.save();
          
          // Update stock status in MongoDB
          await Product.findOneAndUpdate(
            { id: item.productId },
            { stock_status: 'lowstock' }
          );
        }
        
        // Emit socket event for stock update
        io.emit('stockUpdated', [result]);
      } catch (error) {
        console.error(`Error updating stock for product ${item.productId}:`, error);
        // Continue with other products even if this one fails
      }
    }
    
    // Emit socket event for all products to ensure UI is in sync
    try {
      const allProducts = await Product.find({});
      io.emit('stockUpdated', allProducts);
    } catch (error) {
      console.error('Error fetching products for socket update:', error);
    }

    // If a discount code was used, increment its usage count
    if (orderData.discountCode) {
      const discountCode = await DiscountCode.findOne({ 
        code: orderData.discountCode.trim().toUpperCase() 
      });
      
      if (discountCode) {
        discountCode.currentUses += 1;
        await discountCode.save();
        
        // Set the discount percentage based on the discount code type
        if (discountCode.discountType === 'percentage') {
          order.discountPercentage = discountCode.discountValue;
        } else {
          // For fixed amount discounts, calculate the percentage
          order.discountPercentage = (orderData.discount / orderData.subtotal) * 100;
        }
        await order.save();
      }
    }

    // Create notification for registered users
    if (orderData.userType === 'registered' && orderData.userId) {
      const notification = new Notification({
        userId: orderData.userId,
        title: 'Order Placed',
        message: `Your order #${order.orderId} has been placed successfully.`,
        type: 'order_placed',
        orderId: order.orderId,
        orderStatus: order.status
      });
      await notification.save();
    }

    // Create admin notification for any order
    const adminNotification = new AdminNotification({
      title: 'New Order Placed',
      message: `A new order #${order.orderId} has been placed by ${orderData.customerInfo.firstName} ${orderData.customerInfo.lastName}.`,
      type: 'order_placed',
      orderId: order.orderId,
      orderStatus: order.status
    });
    await adminNotification.save();

    // Send confirmation email
    try {
      await sendOrderConfirmation(order);
    } catch (emailError) {
      console.error('Failed to send order confirmation email:', emailError);
      // Continue with the order process even if email fails
    }

    // Send Discord webhook for order payment
    try {
      const customerName = `${orderData.customerInfo.firstName} ${orderData.customerInfo.lastName}`;
      await sendDiscordWebhook({
        orderId: order.orderId,
        customerName: customerName,
        total: order.total,
        itemCount: order.items.length,
        paymentMethod: order.paymentMethod || 'Credit Card',
        status: order.status
      }, 'order.payment');
    } catch (webhookError) {
      console.error('Failed to send Discord webhook:', webhookError);
      // Continue with the order process even if webhook fails
    }

    // Clear the user's cart if they are authenticated
    if (orderData.userType === 'registered' && orderData.userId) {
      try {
        await Cart.findOneAndUpdate(
          { userId: orderData.userId },
          { items: [] }
        );
      } catch (cartError) {
        console.error('Failed to clear user cart after order:', cartError);
        // Continue with the order process even if cart clearing fails
      }
    }

    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      order: {
        orderId: order.orderId,
        status: order.status,
        createdAt: order.createdAt
      }
    });
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating order',
      error: error.message
    });
  }
});

// Get order by tracking ID (no authentication required)
app.get('/api/orders/track/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Return limited information for security
    const orderInfo = {
      orderId: order.orderId,
      customerInfo: {
        firstName: order.customerInfo.firstName,
        lastName: order.customerInfo.lastName,
        email: order.customerInfo.email
      },
      status: order.status,
      statusHistory: order.statusHistory,
      createdAt: order.createdAt,
      shippingMethod: order.shippingMethod,
      total: order.total
    };
    
    res.status(200).json({
      success: true,
      order: orderInfo
    });
  } catch (error) {
    console.error('Error tracking order:', error);
    res.status(500).json({
      success: false,
      message: 'Error tracking order',
      error: error.message
    });
  }
});

// Get user's orders (requires authentication)
app.get('/api/orders', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const orders = await Order.find({ userId }).sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
});

// Get order details (requires authentication and must be the order owner)
app.get('/api/orders/:orderId', authenticateUser, async (req, res) => {
  try {
    const { orderId } = req.params;
    const userId = req.user.id;
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Check if the user is the owner of the order
    if (order.userType === 'registered' && order.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to view this order'
      });
    }
    
    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order details',
      error: error.message
    });
  }
});

// Update order status (admin only)
app.put('/api/admin/orders/:orderId/status', authenticateAdmin, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, note } = req.body;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Update order status
    const previousStatus = order.status;
    order.status = status;
    
    // Add note to status history if provided
    if (order.isModified('status')) {
      const statusHistoryEntry = {
        status,
        date: new Date()
      };
      
      if (note) {
        statusHistoryEntry.note = note;
      } else {
        statusHistoryEntry.note = `Status changed from ${previousStatus} to ${status} by admin`;
      }
      
      order.statusHistory.push(statusHistoryEntry);
    }
    
    // Set flag to skip automatic history update
    order._skipHistoryUpdate = true;
    await order.save();
    
    // Create notification for the user if registered
    if (order.userType === 'registered' && order.userId) {
      const statusVerb = status === 'delivered' ? 'has been' : 'is now';
      
      const notification = new Notification({
        userId: order.userId,
        title: `Order Status Updated`,
        message: `Your order #${order.orderId} ${statusVerb} ${status}.`,
        type: 'order_status_change',
        orderId: order.orderId,
        orderStatus: status
      });
      
      await notification.save();
    }

    // Create admin notification for status change
    const adminNotification = new AdminNotification({
      title: 'Order Status Changed',
      message: `Order #${order.orderId} status changed from ${previousStatus} to ${status}.`,
      type: 'order_status_change',
      orderId: order.orderId,
      orderStatus: status
    });
    
    await adminNotification.save();
    
    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      order: {
        orderId: order.orderId,
        status: order.status,
        previousStatus,
        statusHistory: order.statusHistory
      }
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message
    });
  }
});

// Add admin order endpoints before the server listen statement

// Get all orders for admin
app.get('/api/admin/orders', authenticateAdmin, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Error fetching admin orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
});

// Get single order details for admin
app.get('/api/admin/orders/:orderId', authenticateAdmin, async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order details',
      error: error.message
    });
  }
});

// Start the server with validation
startServer();

// Add notification routes before the server listen statement

// Get user notifications
app.get('/api/notifications', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    
    const notifications = await Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100);
    
    // Count unread notifications
    const unreadCount = await Notification.countDocuments({ 
      userId, 
      read: false 
    });
    
    res.status(200).json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error('Error fetching notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching notifications',
      error: error.message
    });
  }
});

// Mark notification as read
app.put('/api/notifications/:id/read', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    const notificationId = req.params.id;
    
    const notification = await Notification.findById(notificationId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }
    
    // Check if the user owns this notification
    if (notification.userId.toString() !== userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this notification'
      });
    }
    
    notification.read = true;
    await notification.save();
    
    // Count remaining unread notifications
    const unreadCount = await Notification.countDocuments({ 
      userId, 
      read: false 
    });
    
    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      unreadCount
    });
  } catch (error) {
    console.error('Error updating notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating notification',
      error: error.message
    });
  }
});

// Mark all notifications as read
app.put('/api/notifications/read-all', authenticateUser, async (req, res) => {
  try {
    const userId = req.user.id;
    
    await Notification.updateMany(
      { userId, read: false },
      { $set: { read: true } }
    );
    
    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      unreadCount: 0
    });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking all notifications as read',
      error: error.message
    });
  }
});

// Get admin notifications
app.get('/api/admin/notifications', authenticateAdmin, async (req, res) => {
  try {
    const notifications = await AdminNotification.find()
      .sort({ createdAt: -1 })
      .limit(100);
    
    // Count unread notifications
    const unreadCount = await AdminNotification.countDocuments({ read: false });
    
    res.status(200).json({
      success: true,
      notifications,
      unreadCount
    });
  } catch (error) {
    console.error('Error fetching admin notifications:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching admin notifications',
      error: error.message
    });
  }
});

// Mark admin notification as read
app.put('/api/admin/notifications/:id/read', authenticateAdmin, async (req, res) => {
  try {
    const notificationId = req.params.id;
    
    const notification = await AdminNotification.findById(notificationId);
    
    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }
    
    notification.read = true;
    await notification.save();
    
    // Count remaining unread notifications
    const unreadCount = await AdminNotification.countDocuments({ read: false });
    
    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      unreadCount
    });
  } catch (error) {
    console.error('Error updating admin notification:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating admin notification',
      error: error.message
    });
  }
});

// Mark all admin notifications as read
app.put('/api/admin/notifications/read-all', authenticateAdmin, async (req, res) => {
  try {
    await AdminNotification.updateMany(
      { read: false },
      { $set: { read: true } }
    );
    
    res.status(200).json({
      success: true,
      message: 'All notifications marked as read',
      unreadCount: 0
    });
  } catch (error) {
    console.error('Error marking all admin notifications as read:', error);
    res.status(500).json({
      success: false,
      message: 'Error marking all admin notifications as read',
      error: error.message
    });
  }
});

// Discount Code API Endpoints

// Get all discount codes (admin only)
app.get('/api/admin/discount-codes', authenticateAdmin, async (req, res) => {
  try {
    const discountCodes = await DiscountCode.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      discountCodes
    });
  } catch (error) {
    console.error('Error fetching discount codes:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching discount codes',
      error: error.message
    });
  }
});

// Get single discount code (admin only)
app.get('/api/admin/discount-codes/:id', authenticateAdmin, async (req, res) => {
  try {
    const discountCode = await DiscountCode.findById(req.params.id);
    
    if (!discountCode) {
      return res.status(404).json({
        success: false,
        message: 'Discount code not found'
      });
    }
    
    res.status(200).json({
      success: true,
      discountCode
    });
  } catch (error) {
    console.error('Error fetching discount code:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching discount code',
      error: error.message
    });
  }
});

// Create a new discount code (admin only)
app.post('/api/admin/discount-codes', authenticateAdmin, async (req, res) => {
  try {
    const {
      code,
      type,
      description,
      discountType,
      discountValue,
      maxUses,
      minPurchaseAmount,
      startDate,
      endDate,
      isActive
    } = req.body;
    
    // Validate required fields
    if (!code || !description || !discountType || discountValue === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Required fields are missing'
      });
    }
    
    // Check if code already exists (case insensitive)
    const existingCode = await DiscountCode.findOne({ 
      code: code.trim().toUpperCase() 
    });
    
    if (existingCode) {
      return res.status(409).json({
        success: false,
        message: 'Discount code already exists'
      });
    }
    
    // Create new discount code
    const discountCode = new DiscountCode({
      code: code.trim().toUpperCase(),
      type: type || 'discount',
      description,
      discountType,
      discountValue,
      maxUses: maxUses !== undefined ? maxUses : null,
      minPurchaseAmount: minPurchaseAmount || 0,
      startDate: startDate || new Date(),
      endDate: endDate || null,
      isActive: isActive !== undefined ? isActive : true
    });
    
    await discountCode.save();
    
    res.status(201).json({
      success: true,
      message: 'Discount code created successfully',
      discountCode
    });
  } catch (error) {
    console.error('Error creating discount code:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating discount code',
      error: error.message
    });
  }
});

// Update a discount code (admin only)
app.put('/api/admin/discount-codes/:id', authenticateAdmin, async (req, res) => {
  try {
    const {
      code,
      type,
      description,
      discountType,
      discountValue,
      maxUses,
      minPurchaseAmount,
      startDate,
      endDate,
      isActive,
      currentUses
    } = req.body;
    
    const discountCode = await DiscountCode.findById(req.params.id);
    
    if (!discountCode) {
      return res.status(404).json({
        success: false,
        message: 'Discount code not found'
      });
    }
    
    // If code is being changed, check if new code already exists
    if (code && code.trim().toUpperCase() !== discountCode.code) {
      const existingCode = await DiscountCode.findOne({ 
        code: code.trim().toUpperCase(),
        _id: { $ne: req.params.id }
      });
      
      if (existingCode) {
        return res.status(409).json({
          success: false,
          message: 'Discount code already exists'
        });
      }
      
      discountCode.code = code.trim().toUpperCase();
    }
    
    // Update fields if provided
    if (type !== undefined) discountCode.type = type;
    if (description) discountCode.description = description;
    if (discountType) discountCode.discountType = discountType;
    if (discountValue !== undefined) discountCode.discountValue = discountValue;
    if (maxUses !== undefined) discountCode.maxUses = maxUses;
    if (currentUses !== undefined) discountCode.currentUses = currentUses;
    if (minPurchaseAmount !== undefined) discountCode.minPurchaseAmount = minPurchaseAmount;
    if (startDate) discountCode.startDate = startDate;
    if (endDate !== undefined) discountCode.endDate = endDate;
    if (isActive !== undefined) discountCode.isActive = isActive;
    
    await discountCode.save();
    
    res.status(200).json({
      success: true,
      message: 'Discount code updated successfully',
      discountCode
    });
  } catch (error) {
    console.error('Error updating discount code:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating discount code',
      error: error.message
    });
  }
});

// Delete a discount code (admin only)
app.delete('/api/admin/discount-codes/:id', authenticateAdmin, async (req, res) => {
  try {
    const discountCode = await DiscountCode.findById(req.params.id);
    
    if (!discountCode) {
      return res.status(404).json({
        success: false,
        message: 'Discount code not found'
      });
    }
    
    await DiscountCode.deleteOne({ _id: req.params.id });
    
    res.status(200).json({
      success: true,
      message: 'Discount code deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting discount code:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting discount code',
      error: error.message
    });
  }
});

// Validate a discount code (for users)
app.post('/api/discount-codes/validate', async (req, res) => {
  try {
    const { code, subtotal } = req.body;
    
    if (!code) {
      return res.status(400).json({
        success: false,
        message: 'Discount code is required'
      });
    }
    
    const discountCode = await DiscountCode.findOne({ 
      code: code.trim().toUpperCase() 
    });
    
    if (!discountCode) {
      return res.status(404).json({
        success: false,
        message: 'Invalid discount code'
      });
    }
    
    // Check if code is valid
    if (!discountCode.isValid()) {
      let message = 'This discount code is no longer valid';
      
      if (discountCode.maxUses !== null && discountCode.currentUses >= discountCode.maxUses) {
        message = 'This discount code has reached its maximum number of uses';
      } else if (discountCode.endDate && new Date() > discountCode.endDate) {
        message = 'This discount code has expired';
      } else if (discountCode.startDate && new Date() < discountCode.startDate) {
        message = 'This discount code is not yet active';
      }
      
      return res.status(400).json({
        success: false,
        message
      });
    }
    
    // Check minimum purchase amount
    if (subtotal && discountCode.minPurchaseAmount > 0 && subtotal < discountCode.minPurchaseAmount) {
      return res.status(400).json({
        success: false,
        message: `This discount code requires a minimum purchase of $${discountCode.minPurchaseAmount.toFixed(2)}`
      });
    }
    
    // Calculate discount amount
    let discountAmount = 0;
    if (subtotal) {
      if (discountCode.discountType === 'percentage') {
        discountAmount = (subtotal * discountCode.discountValue) / 100;
      } else {
        discountAmount = discountCode.discountValue;
        // Don't allow discount to exceed subtotal
        if (discountAmount > subtotal) {
          discountAmount = subtotal;
        }
      }
    }
    
    res.status(200).json({
      success: true,
      discountCode: {
        _id: discountCode._id,
        code: discountCode.code,
        type: discountCode.type,
        discountType: discountCode.discountType,
        discountValue: discountCode.discountValue,
        minPurchaseAmount: discountCode.minPurchaseAmount
      },
      discountAmount: subtotal ? discountAmount : undefined
    });
  } catch (error) {
    console.error('Error validating discount code:', error);
    res.status(500).json({
      success: false,
      message: 'Error validating discount code',
      error: error.message
    });
  }
});

// Admin settings update route
app.put('/api/admin/settings', authenticateAdmin, async (req, res) => {
  try {
    const { username, email, currentPassword, newPassword } = req.body;
    const admin = req.admin;

    if (!admin) {
      return res.status(404).json({ message: 'Admin not found' });
    }

    // Verify current password
    const isPasswordValid = await admin.comparePassword(currentPassword);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Current password is incorrect' });
    }

    // Update username and email
    admin.username = username;
    admin.email = email;

    // Update password if provided
    if (newPassword) {
      admin.password = newPassword;
      // The pre-save hook will handle password hashing
    }

    await admin.save();

    res.json({ message: 'Settings updated successfully' });
  } catch (error) {
    console.error('Error updating admin settings:', error);
    res.status(500).json({ message: 'Error updating settings' });
  }
});

// Register API routes
app.use('/api/admin', adminRoutes);
// Add admin management routes
const adminManagementRoutes = require('./routes/adminManagement');
app.use('/api/manage-admin', adminManagementRoutes);
// uploadRoutes already registered at the top

// ... rest of the API routes and middleware ...

// Test route for Discord webhook (admin-only)
app.post('/api/admin/test-discord-webhook', authenticateAdmin, async (req, res) => {
  try {
    // Get webhook URL and trigger from environment variables
    const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
    const configuredTriggers = process.env.DISCORD_WEBHOOK_TRIGGER || '';
    
    if (!webhookUrl) {
      return res.status(400).json({
        success: false,
        message: 'Discord webhook URL not configured in environment variables'
      });
    }
    
    // Send a test message
    const result = await sendDiscordWebhook({
      orderId: 'TEST-123',
      customerName: 'Test Customer',
      total: 99.99,
      itemCount: 3,
      paymentMethod: 'Credit Card',
      status: 'Processing'
    }, 'order.payment');
    
    return res.status(200).json({
      success: true,
      message: 'Discord webhook test sent successfully',
      url: webhookUrl,
      triggers: configuredTriggers,
      result
    });
  } catch (error) {
    console.error('Error testing Discord webhook:', error);
    return res.status(500).json({
      success: false,
      message: 'Error testing Discord webhook',
      error: error.message
    });
  }
});

// Email templates routes
app.use('/api/email-templates', emailTemplatesRoutes);

// After other route registrations
app.use('/api/customizations', customizationRoutes);

// Admin User Management Routes
app.get('/api/admin/users', authenticateAdmin, async (req, res) => {
  try {
    // Fetch all users from the database, excluding passwords
    const users = await User.find().select('-password');
    res.status(200).json({ success: true, users });
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.post('/api/admin/users', authenticateAdmin, async (req, res) => {
  try {
    const { username, email, password, isActive } = req.body;
    
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'User creation failed - email already exists',
        errors: [
          { field: 'email', message: `This email already exists` }
        ]
      });
    }
    
    // Create new user
    const user = new User({
      username,
      email,
      password,
      isActive: isActive !== undefined ? isActive : true // Default to true if not provided
    });
    
    // Save user to database
    await user.save();
    
    // Remove password from response
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      state: user.state,
      country: user.country,
      postalCode: user.postalCode,
      isActive: user.isActive,
      createdAt: user.createdAt
    };
    
    res.status(201).json({
      success: true,
      message: 'User created successfully',
      user: userResponse
    });
    
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.put('/api/admin/users/:id', authenticateAdmin, async (req, res) => {
  try {
    const { username, email, phone, address, city, state, country, postalCode, isActive } = req.body;
    const userId = req.params.id;
    
    // Find user
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    // Check if updating email and if it already exists
    if (email && email !== user.email) {
      const existingEmail = await User.findOne({ email });
      
      if (existingEmail) {
        return res.status(400).json({ 
          success: false, 
          message: 'Email already in use by another user'
        });
      }
      
      user.email = email;
    }
    
    // Update fields
    if (username) user.username = username;
    if (phone !== undefined) user.phone = phone;
    if (address !== undefined) user.address = address;
    if (city !== undefined) user.city = city;
    if (state !== undefined) user.state = state;
    if (country !== undefined) user.country = country;
    if (postalCode !== undefined) user.postalCode = postalCode;
    if (isActive !== undefined) user.isActive = isActive;
    
    await user.save();
    
    // Remove password from response
    const userResponse = {
      _id: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      address: user.address,
      city: user.city,
      state: user.state,
      country: user.country,
      postalCode: user.postalCode,
      isActive: user.isActive,
      createdAt: user.createdAt
    };
    
    res.status(200).json({
      success: true,
      message: 'User updated successfully',
      user: userResponse
    });
    
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

app.delete('/api/admin/users/:id', authenticateAdmin, async (req, res) => {
  try {
    const userId = req.params.id;
    
    // Find and delete user
    const user = await User.findByIdAndDelete(userId);
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
    
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Add endpoint to get/set backup retention count
app.get('/api/backups/retention', authenticateAdmin, (req, res) => {
  res.json({ retention: BACKUP_RETENTION_COUNT });
});

app.post('/api/backups/retention', authenticateAdmin, (req, res) => {
  const { retention } = req.body;
  
  if (!Number.isInteger(retention) || retention < 1) {
    return res.status(400).json({ error: 'Retention count must be a positive integer' });
  }
  
  BACKUP_RETENTION_COUNT = retention;
  console.log(`Backup retention count updated to ${BACKUP_RETENTION_COUNT}`);
  
  res.json({ success: true, retention: BACKUP_RETENTION_COUNT });
});

// Add endpoint to manually create a backup
app.post('/api/backups/create', authenticateAdmin, async (req, res) => {
  try {
    // We'll create a backup based on the current database state, not the Excel file
    const { Product } = require('./models');
    const productCount = await Product.countDocuments();
    
    if (productCount === 0) {
      return res.status(404).json({ error: 'No products found in database to backup' });
    }
    
    console.log(`Creating manual backup from ${productCount} products in database`);
    const backupUrl = await backupExcelFile(true); // Use in-memory mode
    
    if (!backupUrl) {
      return res.status(500).json({ error: 'Failed to create backup' });
    }
    
    res.json({ 
      success: true, 
      message: 'Backup created successfully from current database', 
      url: backupUrl,
      productCount 
    });
  } catch (error) {
    console.error('Error creating manual backup:', error);
    res.status(500).json({ error: 'Failed to create backup', details: error.message });
  }
});

// Import email login service
const { 
  createLoginToken, 
  sendLoginEmail, 
  verifyLoginToken 
} = require('./services/emailLoginService');

// Email-only Login Routes

// Request login link via email
app.post('/api/auth/email-link', async (req, res) => {
  try {
    const { email } = req.body;
    
    // Validate email
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Valid email address is required'
      });
    }

    // Check if user is already logged in as admin or sales representative
    const adminToken = req.cookies.adminToken;
    const salesRepToken = req.cookies.salesRepToken;
    
    if (adminToken) {
      try {
        const decoded = jwt.verify(adminToken, JWT_SECRET);
        if (decoded && decoded.id) {
          return res.status(403).json({
            success: false,
            message: 'Cannot request user login link while logged in as admin. Please logout from admin first.'
          });
        }
      } catch (err) {
        // Invalid admin token, can proceed
        console.log('Invalid admin token, proceeding with email link request');
      }
    }
    
    if (salesRepToken) {
      try {
        const decoded = jwt.verify(salesRepToken, JWT_SECRET);
        if (decoded && decoded.id) {
          return res.status(403).json({
            success: false,
            message: 'Cannot request user login link while logged in as sales representative. Please logout from sales representative first.'
          });
        }
      } catch (err) {
        // Invalid sales rep token, can proceed
        console.log('Invalid sales rep token, proceeding with email link request');
      }
    }

    // Check if user with this email exists
    const user = await User.findOne({ email: email.toLowerCase() });
    
    if (!user) {
      // Return a specific error that the email doesn't exist
      return res.status(404).json({
        success: false,
        message: 'Email not found. Please register an account first.'
      });
    }
    
    // Check if user is active
    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: 'Account deactivated',
        errors: [
          { field: 'email', message: 'Your account has been deactivated by an administrator. Please contact support for assistance.' }
        ]
      });
    }
    
    // Create a login token
    const token = await createLoginToken(email);
    
    // Send login email
    await sendLoginEmail(email, token);
    
    // Send success response to client
    res.status(200).json({
      success: true,
      message: 'Login link sent to your email'
    });
  } catch (error) {
    console.error('Email login request error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to process your request',
      error: error.message
    });
  }
});

// Verify login token
app.post('/api/auth/verify-token', async (req, res) => {
  try {
    const { token } = req.body;
    
    if (!token) {
      return res.status(400).json({
        success: false,
        message: 'Token is required'
      });
    }
    
    // Check if user is already logged in as admin or sales representative
    const adminToken = req.cookies.adminToken;
    const salesRepToken = req.cookies.salesRepToken;
    
    if (adminToken) {
      try {
        const decoded = jwt.verify(adminToken, JWT_SECRET);
        if (decoded && decoded.id) {
          return res.status(403).json({
            success: false,
            message: 'Cannot login as user while logged in as admin. Please logout from admin first.'
          });
        }
      } catch (err) {
        // Invalid admin token, can proceed with user login
        console.log('Invalid admin token, proceeding with user login');
      }
    }
    
    if (salesRepToken) {
      try {
        const decoded = jwt.verify(salesRepToken, JWT_SECRET);
        if (decoded && decoded.id) {
          return res.status(403).json({
            success: false,
            message: 'Cannot login as user while logged in as sales representative. Please logout from sales representative first.'
          });
        }
      } catch (err) {
        // Invalid sales rep token, can proceed with user login
        console.log('Invalid sales rep token, proceeding with user login');
      }
    }
    
    // Verify the token and get user details
    const user = await verifyLoginToken(token);
    
    // Create a JWT token for future authentication
    const jwtToken = jwt.sign(
      { id: user._id },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    
    // Set cookie with token
    res.cookie('userToken', jwtToken, {
      httpOnly: true,
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });
    
    // Return success response with user data
    res.status(200).json({
      success: true,
      message: 'Login successful',
      user,
      token: jwtToken
    });
  } catch (error) {
    console.error('Token verification error:', error);
    res.status(401).json({
      success: false,
      message: error.message || 'Invalid or expired token'
    });
  }
});

// Sales Representative Order Routes

// Get all orders for sales representatives
app.get('/api/sales-rep/orders', authenticateSalesRep, async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      orders
    });
  } catch (error) {
    console.error('Error fetching sales rep orders:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching orders',
      error: error.message
    });
  }
});

// Get single order details for sales representatives
app.get('/api/sales-rep/orders/:orderId', authenticateSalesRep, async (req, res) => {
  try {
    const { orderId } = req.params;
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    res.status(200).json({
      success: true,
      order
    });
  } catch (error) {
    console.error('Error fetching order details:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching order details',
      error: error.message
    });
  }
});

// Update order status (sales rep only)
app.put('/api/sales-rep/orders/:orderId/status', authenticateSalesRep, async (req, res) => {
  try {
    const { orderId } = req.params;
    const { status, note } = req.body;
    
    if (!status) {
      return res.status(400).json({
        success: false,
        message: 'Status is required'
      });
    }
    
    const order = await Order.findOne({ orderId });
    
    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }
    
    // Update order status
    const previousStatus = order.status;
    order.status = status;
    
    // Add note to status history if provided
    if (order.isModified('status')) {
      const statusHistoryEntry = {
        status,
        date: new Date()
      };
      
      if (note) {
        statusHistoryEntry.note = note;
      } else {
        statusHistoryEntry.note = `Status changed from ${previousStatus} to ${status} by sales representative`;
      }
      
      order.statusHistory.push(statusHistoryEntry);
    }
    
    // Set flag to skip automatic history update
    order._skipHistoryUpdate = true;
    await order.save();
    
    // Create notification for the user if registered
    if (order.userType === 'registered' && order.userId) {
      const statusVerb = status === 'delivered' ? 'has been' : 'is now';
      
      const notification = new Notification({
        userId: order.userId,
        title: `Order Status Updated`,
        message: `Your order #${order.orderId} ${statusVerb} ${status}.`,
        type: 'order_status_change',
        orderId: order.orderId,
        orderStatus: status
      });
      
      await notification.save();
    }

    // Create admin notification for status change
    const adminNotification = new AdminNotification({
      title: 'Order Status Changed',
      message: `Order #${order.orderId} status changed from ${previousStatus} to ${status} by sales representative.`,
      type: 'order_status_change',
      orderId: order.orderId,
      orderStatus: status
    });
    
    await adminNotification.save();
    
    res.status(200).json({
      success: true,
      message: 'Order status updated successfully',
      order: {
        orderId: order.orderId,
        status: order.status,
        previousStatus,
        statusHistory: order.statusHistory
      }
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating order status',
      error: error.message
    });
  }
});

// Append products to existing database (instead of replacing)
app.post('/api/products/append', upload.single('excelFile'), async (req, res) => {
  // Add a longer timeout for this route
  req.setTimeout(120000); // 120 seconds
  
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    console.log(`Processing Excel file for appending: ${req.file.originalname} (${req.file.size} bytes)`);
    
    // Create a backup of current database state before appending - using in-memory mode
    console.log('Creating backup of current database state before appending new products...');
    await backupExcelFile(true);
    
    // Read the uploaded Excel file
    const tempFilePath = req.file.path;
    
    // Statistics to return to client
    let stats = {
      totalProducts: 0,
      appendedProducts: 0,
      duplicateProducts: 0,
      taxonomyCounts: {}
    };
    
    try {
      // Try to read the file to ensure it's valid
      const workbook = XLSX.readFile(tempFilePath);
      const worksheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[worksheetName];
      const uploadedProducts = XLSX.utils.sheet_to_json(worksheet);
      
      if (!Array.isArray(uploadedProducts)) {
        throw new Error('Invalid Excel format');
      }
      
      stats.totalProducts = uploadedProducts.length;
      console.log(`Uploaded file contains ${uploadedProducts.length} products to append`);
      
      // Get current products from MongoDB for duplicate checking
      const { Product } = require('./models');
      const existingProducts = await Product.find({});
      console.log(`Found ${existingProducts.length} existing products in database`);
      
      // Create a set of existing SKUs for quick duplicate checking
      const existingSkus = new Set();
      existingProducts.forEach(product => {
        // Check all possible SKU/ID fields to avoid duplicates
        if (product.sku) {
          const skuValue = typeof product.sku === 'string' ? product.sku.toLowerCase() : String(product.sku).toLowerCase();
          existingSkus.add(skuValue);
        }
        if (product.SKU) {
          const skuValue = typeof product.SKU === 'string' ? product.SKU.toLowerCase() : String(product.SKU).toLowerCase();
          existingSkus.add(skuValue);
        }
        if (product.id) {
          const idValue = typeof product.id === 'string' ? product.id.toLowerCase() : String(product.id).toLowerCase();
          existingSkus.add(idValue);
        }
        if (product.ID) {
          const idValue = typeof product.ID === 'string' ? product.ID.toLowerCase() : String(product.ID).toLowerCase();
          existingSkus.add(idValue);
        }
      });
      
      console.log(`Created index of ${existingSkus.size} unique SKUs/IDs for duplicate checking`);
      
      // Filter out products that already exist (based on SKU)
      const newProducts = [];
      const duplicates = [];
      
      // First normalize the products
      const { normalizeProducts, validateProducts } = require('./utils/productNormalizer');
      const normalizedProducts = normalizeProducts(uploadedProducts);
      
      // Check for duplicates
      for (const product of normalizedProducts) {
        let isDuplicate = false;
        
        // Check SKU, id, or other identifiers - safely handle non-string values
        const checkSkuDuplicate = (field) => {
          if (!product[field]) return false;
          const fieldValue = typeof product[field] === 'string' 
            ? product[field].toLowerCase() 
            : String(product[field]).toLowerCase();
          return existingSkus.has(fieldValue);
        };
        
        if (checkSkuDuplicate('sku') || checkSkuDuplicate('SKU') || 
            checkSkuDuplicate('id') || checkSkuDuplicate('ID')) {
          isDuplicate = true;
        }
        
        if (isDuplicate) {
          duplicates.push(product);
        } else {
          newProducts.push(product);
          
          // Add this SKU to the set to prevent duplicates within the upload
          const addToExistingSkus = (field) => {
            if (!product[field]) return;
            const fieldValue = typeof product[field] === 'string' 
              ? product[field].toLowerCase() 
              : String(product[field]).toLowerCase();
            existingSkus.add(fieldValue);
          };
          
          addToExistingSkus('sku');
          addToExistingSkus('SKU');
          addToExistingSkus('id');
          addToExistingSkus('ID');
        }
      }
      
      stats.duplicateProducts = duplicates.length;
      stats.appendedProducts = newProducts.length;
      
      console.log(`Found ${stats.duplicateProducts} duplicate products (will be skipped)`);
      console.log(`Appending ${stats.appendedProducts} new products to database`);
      
      // Validate the new products before insertion
      const validationResults = validateProducts(newProducts);
      
      // If there are validation errors, return them to the client
      if (validationResults.errorCount > 0) {
        console.log(`Found ${validationResults.errorCount} products with validation errors`);
        
        return res.status(400).json({
          error: 'Excel file contains invalid product data',
          details: {
            message: 'Some products contain invalid data that cannot be saved to the database',
            validationResults,
            errorCount: validationResults.errorCount,
            totalProducts: validationResults.totalProducts,
            invalidProducts: validationResults.invalidProducts.slice(0, 10) // Limit to first 10 for reasonable response size
          }
        });
      }
      
      // If there are no products to append, return success with 0 count
      if (newProducts.length === 0) {
        return res.json({
          success: true,
          message: 'All products already exist in the database',
          stats: {
            totalProducts: stats.totalProducts,
            appendedProducts: 0,
            duplicateProducts: stats.duplicateProducts,
            totalInDatabase: existingProducts.length
          }
        });
      }
      
      // Extract taxonomy data from new products
      const { categories, brands, countries, varietals, types } = extractUniqueValues(newProducts);
      
      stats.taxonomyCounts = {
        categories: categories.length,
        brands: brands.length,
        countries: countries.length,
        varietals: varietals.length,
        types: types.length
      };
      
      console.log('Extracted taxonomy counts from new products:');
      console.log(`- Categories: ${categories.length}`);
      console.log(`- Brands: ${brands.length}`);
      console.log(`- Countries: ${countries.length}`);
      console.log(`- Varietals: ${varietals.length}`);
      console.log(`- Types: ${types.length}`);
      
      try {
        // First update all taxonomy collections
        await Promise.all([
          updateTaxonomyCollection(Category, categories),
          updateTaxonomyCollection(Brand, brands),
          updateTaxonomyCollection(Country, countries),
          updateTaxonomyCollection(Varietal, varietals),
          updateTaxonomyCollection(Type, types)
        ]);
        
        // Insert the new products into MongoDB
        if (newProducts.length > 0) {
          await Product.insertMany(newProducts);
          console.log(`Successfully appended ${newProducts.length} products to MongoDB database`);
        }
        
        // Get updated product count
        const updatedProductCount = await Product.countDocuments();
        stats.totalInDatabase = updatedProductCount;
        
        // Write taxonomy files
        const taxonomyDir = path.join(__dirname, 'public', 'taxonomy');
        if (!fs.existsSync(taxonomyDir)) {
          fs.mkdirSync(taxonomyDir, { recursive: true });
        }
        
        // Get all taxonomy items (existing + new)
        const allCategories = await Category.find().distinct('name');
        const allBrands = await Brand.find().distinct('name');
        const allCountries = await Country.find().distinct('name');
        const allVarietals = await Varietal.find().distinct('name');
        const allTypes = await Type.find().distinct('name');
        
        // Write updated taxonomy files
        fs.writeFileSync(
          path.join(taxonomyDir, 'categories.json'), 
          JSON.stringify(allCategories, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'brands.json'), 
          JSON.stringify(allBrands, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'countries.json'), 
          JSON.stringify(allCountries, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'varietals.json'), 
          JSON.stringify(allVarietals, null, 2)
        );
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'types.json'), 
          JSON.stringify(allTypes, null, 2)
        );
        
        // Update combined taxonomy file
        const combinedTaxonomy = {
          categories: allCategories,
          brands: allBrands,
          countries: allCountries,
          varietals: allVarietals,
          types: allTypes
        };
        
        fs.writeFileSync(
          path.join(taxonomyDir, 'all_taxonomy.json'),
          JSON.stringify(combinedTaxonomy, null, 2)
        );
        
        // Emit socket event to notify clients of updated products
        io.emit('stockUpdated', await Product.find({}));
        
        // Clean up the temp file
        try {
          if (fs.existsSync(tempFilePath)) {
            fs.unlinkSync(tempFilePath);
          }
        } catch (cleanupError) {
          console.error('Error cleaning up temp file:', cleanupError);
          // Don't fail the request if cleanup fails
        }
        
        // Send success response
        return res.json({
          success: true,
          message: 'Products appended successfully',
          stats: stats
        });
      } catch (dbError) {
        console.error('Error updating database:', dbError);
        
        // Provide helpful error message
        const errorMessage = dbError.name === 'ValidationError' 
          ? 'Product validation failed: Some fields have invalid data types'
          : dbError.message;
        
        // Extract validation errors if available
        let validationDetails = {};
        if (dbError.name === 'ValidationError' && dbError.errors) {
          validationDetails = Object.keys(dbError.errors).reduce((acc, field) => {
            acc[field] = dbError.errors[field].message;
            return acc;
          }, {});
        }
        
        return res.status(500).json({ 
          error: 'Database update failed', 
          details: {
            message: errorMessage,
            validationErrors: validationDetails
          }
        });
      }
    } catch (err) {
      console.error('Error processing Excel file:', err);
      
      // Remove temp file
      try {
        if (fs.existsSync(tempFilePath)) {
          fs.unlinkSync(tempFilePath);
        }
      } catch (cleanupError) {
        console.error('Error cleaning up temp file after error:', cleanupError);
      }
      
      return res.status(400).json({ 
        error: 'Invalid Excel file format',
        details: {
          message: err.message || 'Could not process the Excel file'
        }
      });
    }
  } catch (error) {
    console.error('Error appending products:', error);
    
    res.status(500).json({ 
      error: 'Failed to append products',
      details: {
        message: error.message || 'An unexpected error occurred'
      }
    });
  }
});