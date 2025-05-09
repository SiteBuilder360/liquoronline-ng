const { S3Client, PutObjectCommand, DeleteObjectCommand } = require('@aws-sdk/client-s3');
const { v4: uuidv4 } = require('uuid');

// MinIO configuration
const minioServer = process.env.MINIO_SERVER || 'us-east1.s3.hosting360.ca';
const minioEndpoint = minioServer.startsWith('http') ? minioServer : `https://${minioServer}`;
const minioBucket = process.env.MINIO_BUCKET || 'liquoronline-ng-staging';

// Initialize S3 client
console.log(`Initializing S3 client with endpoint: ${minioEndpoint}`);

const s3Client = new S3Client({
  credentials: {
    accessKeyId: process.env.MINIO_ACCESS_KEY || 'liquoronline-ng',
    secretAccessKey: process.env.MINIO_ACCESS_SECRET || 'pX6Q9oBI7bsYLikGdyeqnzkSfjk8h5EEU21y9GGb'
  },
  endpoint: minioEndpoint,
  forcePathStyle: true,
  region: 'us-east1'
});

/**
 * Upload a file to MinIO S3
 * @param {Buffer} fileData - File data as buffer
 * @param {string} key - S3 object key (filename)
 * @param {string} contentType - MIME type of the file
 * @returns {Promise<{success: boolean, url: string}>} - Object with success status and S3 URL
 */
async function uploadToS3(fileData, key, contentType) {
  try {
    // Generate unique ID if key is not provided
    const finalKey = key || `upload-${uuidv4()}-${Date.now()}`;
    
    // Setup upload parameters
    const params = {
      Bucket: minioBucket,
      Key: finalKey,
      Body: fileData,
      ContentType: contentType || 'application/octet-stream' 
    };
    
    // Upload to S3
    const command = new PutObjectCommand(params);
    await s3Client.send(command);
    
    // Return success response with URL
    const url = `${minioEndpoint}/${minioBucket}/${finalKey}`;
    console.log(`Successfully uploaded file to S3: ${url}`);
    
    return {
      success: true,
      url,
      key: finalKey
    };
  } catch (error) {
    console.error('Error uploading to S3:', error);
    throw error;
  }
}

/**
 * Delete a file from MinIO S3
 * @param {string} key - S3 object key (filename) to delete
 * @returns {Promise<{success: boolean}>} - Object with success status
 */
async function deleteFromS3(key) {
  try {
    if (!key) {
      throw new Error('No key provided for deletion');
    }
    
    // Setup delete parameters
    const params = {
      Bucket: minioBucket,
      Key: key
    };
    
    // Delete from S3
    const command = new DeleteObjectCommand(params);
    await s3Client.send(command);
    
    console.log(`Successfully deleted file from S3: ${key}`);
    return { success: true };
  } catch (error) {
    console.error('Error deleting from S3:', error);
    throw error;
  }
}

module.exports = {
  uploadToS3,
  deleteFromS3
}; 