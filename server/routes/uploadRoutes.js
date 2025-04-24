const express = require('express');
// Update AWS SDK imports from v2 to v3
const { S3Client, ListBucketsCommand, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const router = express.Router();
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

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

// Make sure the MinIO server URL has the https:// prefix
const minioServer = process.env.MINIO_SERVER || 'us-east1.s3.hosting360.ca';
const minioEndpoint = minioServer.startsWith('http') ? minioServer : `https://${minioServer}`;

console.log('Initializing S3 client with endpoint:', minioEndpoint);

// Configure S3 client with MinIO credentials (using AWS SDK v3)
const s3Client = new S3Client({
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY || 'liquoronline-ng',
    secretAccessKey: process.env.MINIO_ACCESS_SECRET || 'pX6Q9oBI7bsYLikGdyeqnzkSfjk8h5EEU21y9GGb'
  },
  endpoint: minioEndpoint,
  forcePathStyle: true, // Use path-style endpoint
  region: 'us-east1', // Explicitly set the region to match the bucket's region
  logger: console
});

// Test connection to MinIO S3 with write permission check
router.get('/test-connection', async (req, res) => {
  try {
    console.log('Testing MinIO connection to endpoint:', minioEndpoint);
    console.log('Using accessKey:', process.env.MINIO_ACCESS_KEY || 'liquoronline-ng');
    
    // List buckets to test connection (using AWS SDK v3)
    const listBucketsCommand = new ListBucketsCommand({});
    const buckets = await s3Client.send(listBucketsCommand);
    console.log('MinIO connection successful, buckets:', buckets.Buckets?.map(b => b.Name));
    
    // Test write permissions by attempting to upload a small test file
    const bucket = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';
    const testKey = `permission-test-${Date.now()}.txt`;
    
    try {
      console.log(`Testing write permissions to bucket: ${bucket}`);
      const putObjectCommand = new PutObjectCommand({
        Bucket: bucket,
        Key: testKey,
        Body: 'This is a test file to verify write permissions',
        ContentType: 'text/plain',
      });
      
      const uploadResult = await s3Client.send(putObjectCommand);
      console.log('Write test successful:', uploadResult);
      
      // Clean up the test file
      const deleteObjectCommand = new DeleteObjectCommand({
        Bucket: bucket,
        Key: testKey
      });
      
      await s3Client.send(deleteObjectCommand);
      
      return res.status(200).json({ 
        message: 'Connection successful with write permissions verified', 
        buckets: buckets.Buckets?.map(b => b.Name) 
      });
    } catch (writeError) {
      console.error('Error testing write permissions:', writeError);
      return res.status(403).json({ 
        error: `Connection successful but write permission denied: ${writeError.message}`,
        buckets: buckets.Buckets?.map(b => b.Name)
      });
    }
  } catch (error) {
    console.error('Error connecting to MinIO S3:', error);
    console.error('Detailed error:', JSON.stringify(error, null, 2));
    return res.status(500).json({ error: `Failed to connect to MinIO S3: ${error.message}` });
  }
});

// Generate a pre-signed URL for client-side uploads
router.post('/presigned-url', async (req, res) => {
  try {
    console.log('Received request for presigned URL:', req.body);
    const { fileName, contentType } = req.body;
    
    if (!fileName || !contentType) {
      console.error('Missing required fields:', { fileName, contentType });
      return res.status(400).json({ error: 'fileName and contentType are required' });
    }
    
    const bucket = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';
    
    console.log(`Generating pre-signed URL for bucket: ${bucket}, file: ${fileName}, type: ${contentType}`);
    console.log('Using MinIO config:', {
      endpoint: minioEndpoint,
      accessKey: process.env.MINIO_ACCESS_KEY || 'liquoronline-ng',
      bucket: bucket
    });
    
    // Generate pre-signed URL for PUT operation (using AWS SDK v3)
    const putObjectCommand = new PutObjectCommand({
      Bucket: bucket,
      Key: fileName,
      ContentType: contentType
    });
    
    // URL expires in 5 minutes
    const presignedUrl = await getSignedUrl(s3Client, putObjectCommand, { expiresIn: 60 * 5 });
    
    console.log('Generated pre-signed URL:', presignedUrl);
    
    // Construct the proper public URL based on forcePathStyle
    let publicUrl;
    if (s3Client.config?.forcePathStyle) {
      publicUrl = `${minioEndpoint}/${bucket}/${fileName}`;
    } else {
      // If not using path style, the bucket is part of the hostname
      const hostnameWithBucket = minioEndpoint.replace('https://', `https://${bucket}.`);
      publicUrl = `${hostnameWithBucket}/${fileName}`;
    }
    
    console.log('Public URL will be:', publicUrl);
    
    return res.status(200).json({ 
      presignedUrl,
      publicUrl
    });
  } catch (error) {
    console.error('Error generating pre-signed URL:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    return res.status(500).json({ error: `Failed to generate pre-signed URL: ${error.message}` });
  }
});

// Server-side upload route as fallback for CORS issues
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const file = req.file;
    const bucket = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';
    
    // Get content type from form data or use mimetype from file
    const contentType = req.body.contentType || file.mimetype;
    
    console.log(`Server-side upload: Uploading ${file.originalname} to bucket ${bucket}`);
    console.log('File details:', {
      originalName: file.originalname,
      mimetype: file.mimetype, 
      size: file.size,
      contentType: contentType
    });
    
    // Generate a unique file name
    const uniqueId = Date.now();
    const extension = path.extname(file.originalname);
    const fileName = `${uniqueId}-${path.basename(file.originalname, extension).replace(/[^a-zA-Z0-9]/g, '')}${extension}`;
    
    // Read the file
    const fileContent = fs.readFileSync(file.path);
    
    // Create a special S3 client just for this upload with explicit region
    const uploadS3Client = new S3Client({
      credentials: {
        accessKeyId: process.env.MINIO_ACCESS_KEY || 'liquoronline-ng',
        secretAccessKey: process.env.MINIO_ACCESS_SECRET || 'pX6Q9oBI7bsYLikGdyeqnzkSfjk8h5EEU21y9GGb'
      },
      endpoint: minioEndpoint,
      forcePathStyle: true,
      region: 'us-east1', // Explicit region
      logger: console,
      // Increase timeout for larger files
      requestHandler: {
        timeout: 300000, // 5 minute timeout
        connectionTimeout: 10000 // 10 seconds to establish connection
      }
    });
    
    // Upload to S3 using AWS SDK v3
    const params = {
      Bucket: bucket,
      Key: fileName,
      Body: fileContent,
      ContentType: contentType,
    };
    
    // Don't set ACL if not needed, some S3 providers don't support it
    // params.ACL = 'public-read';
    
    console.log('Using S3 client with endpoint:', minioEndpoint);
    console.log('Uploading to bucket:', bucket);
    console.log('Upload parameters:', {
      Bucket: params.Bucket,
      Key: params.Key,
      ContentType: params.ContentType,
      ContentLength: fileContent.length,
      Region: uploadS3Client.config?.region
    });
    
    const putObjectCommand = new PutObjectCommand(params);
    const uploadResult = await uploadS3Client.send(putObjectCommand);
    console.log('S3 Upload result:', uploadResult);
    
    // Delete the temporary file
    fs.unlinkSync(file.path);
    
    // Construct the URL manually since Location isn't provided in v3
    let publicUrl;
    if (uploadS3Client.config?.forcePathStyle) {
      publicUrl = `${minioEndpoint}/${bucket}/${fileName}`;
    } else {
      // If not using path style, the bucket is part of the hostname
      const hostnameWithBucket = minioEndpoint.replace('https://', `https://${bucket}.`);
      publicUrl = `${hostnameWithBucket}/${fileName}`;
    }
    
    console.log('File uploaded successfully to S3:', publicUrl);
    
    return res.status(200).json({ publicUrl });
  } catch (error) {
    console.error('Error uploading to MinIO S3:', error);
    console.error('Error details:', JSON.stringify(error, null, 2));
    return res.status(500).json({ error: `Failed to upload to MinIO S3: ${error.message}` });
  }
});

module.exports = router; 