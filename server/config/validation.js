const mongoose = require('mongoose');
const nodemailer = require('nodemailer');
const { S3Client, ListBucketsCommand } = require('@aws-sdk/client-s3');

// Validate MongoDB connection
const validateMongoDB = async () => {
  if (mongoose.connection.readyState !== 1) {
    console.error('MongoDB is not connected. Exiting application.');
    process.exit(1);
  }
  
  try {
    // Ping the database to ensure it's responsive
    await mongoose.connection.db.admin().ping();
    console.log('✅ MongoDB validation successful');
    return true;
  } catch (error) {
    console.error('❌ MongoDB validation failed:', error.message);
    process.exit(1);
  }
};

// Validate SMTP connection
const validateSMTP = async () => {
  try {
    const smtpHost = process.env.EMAIL_SMTP_HOST;
    const smtpPort = process.env.EMAIL_SMTP_PORT;
    const smtpUser = process.env.EMAIL_SMTP_USER;
    const smtpPass = process.env.EMAIL_SMTP_PASS;
    
    // Force secure: true when port is 465 (standard secure SMTP port)
    let secure = smtpPort === '465' ? true : process.env.EMAIL_SMTP_SECURE === 'true';
    
    if (!smtpHost || !smtpPort) {
      console.error('❌ SMTP configuration is missing. Exiting application.');
      process.exit(1);
    }

    // Log SMTP configuration for debugging
    console.log(`Attempting SMTP connection to ${smtpHost}:${smtpPort} (secure: ${secure})`);

    const transport = nodemailer.createTransport({
      host: smtpHost,
      port: parseInt(smtpPort, 10),
      secure: secure,
      auth: {
        user: smtpUser,
        pass: smtpPass
      },
      connectionTimeout: 10000 // 10 seconds timeout
    });

    // Verify SMTP connection
    await transport.verify();
    console.log('✅ SMTP validation successful');
    return true;
  } catch (error) {
    console.error('❌ SMTP validation failed:', error.message);
    if (process.env.NODE_ENV === 'production') {
      console.warn('Continuing despite SMTP validation failure');
      return false;
    } else {
      process.exit(1);
    }
  }
};

// Validate MinIO/S3 connection
const validateMinIO = async () => {
  try {
    const minioServer = process.env.MINIO_SERVER;
    const minioAccessKey = process.env.MINIO_ACCESS_KEY;
    const minioSecretKey = process.env.MINIO_ACCESS_SECRET;
    const minioBucket = process.env.MINIO_BUCKET;
    
    if (!minioServer || !minioAccessKey || !minioSecretKey || !minioBucket) {
      console.error('❌ MinIO configuration is missing. Exiting application.');
      process.exit(1);
    }

    // Setup MinIO endpoint
    const minioEndpoint = minioServer.startsWith('http') ? minioServer : `https://${minioServer}`;
    
    // Create S3 client
    const s3Client = new S3Client({
      credentials: {
        accessKeyId: minioAccessKey,
        secretAccessKey: minioSecretKey
      },
      endpoint: minioEndpoint,
      forcePathStyle: true,
      region: process.env.MINIO_REGION || 'us-east1'
    });

    // Test connection by listing buckets
    const command = new ListBucketsCommand({});
    const response = await s3Client.send(command);
    
    // Check if our bucket exists
    const bucketExists = response.Buckets?.some(b => b.Name === minioBucket);
    if (!bucketExists) {
      console.error(`❌ MinIO bucket '${minioBucket}' not found. Exiting application.`);
      process.exit(1);
    }
    
    console.log('✅ MinIO validation successful');
    return true;
  } catch (error) {
    console.error('❌ MinIO validation failed:', error.message);
    process.exit(1);
  }
};

// Run all validations
const validateServices = async () => {
  console.log('Starting service validation...');
  try {
    await validateMongoDB();
    await validateSMTP();
    await validateMinIO();
    console.log('✅ All services validated successfully');
    return true;
  } catch (error) {
    console.error('❌ Service validation failed:', error.message);
    process.exit(1);
  }
};

module.exports = {
  validateServices,
  validateMongoDB,
  validateSMTP,
  validateMinIO
}; 