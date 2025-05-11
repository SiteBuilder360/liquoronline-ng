const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, ListObjectsV2Command } = require('@aws-sdk/client-s3');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');
const stream = require('stream');
const { promisify } = require('util');

// MinIO backup configuration
const minioServer = process.env.MINIO_BACKUP_SERVER || 'us-east1.s3.hosting360.ca';
const minioEndpoint = minioServer.startsWith('http') ? minioServer : `https://${minioServer}`;
const minioBucket = process.env.MINIO_BACKUP_BUCKET || 'liquoronline-ng-backups';

// Initialize S3 client for backups
console.log(`Initializing backup S3 client with endpoint: ${minioEndpoint} and bucket: ${minioBucket}`);

const s3Client = new S3Client({
  credentials: {
    accessKeyId: process.env.MINIO_BACKUP_ACCESS_KEY || 'liquoronline-ng-bk',
    secretAccessKey: process.env.MINIO_BACKUP_ACCESS_SECRET || 'n9V1Rmm7L9QDHsL8b1N1GWRtcKUdPyVjgyTt3LRW'
  },
  endpoint: minioEndpoint,
  forcePathStyle: true,
  region: 'us-east1'
});

/**
 * Upload a backup file to MinIO S3
 * @param {Buffer} fileData - File data as buffer
 * @param {string} filename - Filename to use for the backup
 * @returns {Promise<{success: boolean, url: string, key: string}>} - Object with success status and S3 URL
 */
async function uploadBackupToS3(fileData, filename) {
  try {
    // Setup upload parameters
    const params = {
      Bucket: minioBucket,
      Key: filename,
      Body: fileData,
      ContentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    };
    
    // Upload to S3
    const command = new PutObjectCommand(params);
    await s3Client.send(command);
    
    // Return success response with URL
    const url = `${minioEndpoint}/${minioBucket}/${filename}`;
    console.log(`Successfully uploaded backup to S3: ${url}`);
    
    return {
      success: true,
      url,
      key: filename
    };
  } catch (error) {
    console.error('Error uploading backup to S3:', error);
    throw error;
  }
}

/**
 * List all backup files in MinIO S3
 * @returns {Promise<Array>} - Array of backup file objects
 */
async function listBackupsFromS3() {
  try {
    // Setup parameters
    const params = {
      Bucket: minioBucket,
      Prefix: 'products-backup-'
    };
    
    // List objects from S3
    const command = new ListObjectsV2Command(params);
    const response = await s3Client.send(command);
    
    // Transform the response into a format similar to what we had with the local backups
    const backups = (response.Contents || []).map(item => {
      // Calculate human-readable size
      let sizeFormatted = '';
      if (item.Size < 1024) {
        sizeFormatted = `${item.Size} B`;
      } else if (item.Size < 1024 * 1024) {
        sizeFormatted = `${(item.Size / 1024).toFixed(2)} KB`;
      } else {
        sizeFormatted = `${(item.Size / (1024 * 1024)).toFixed(2)} MB`;
      }
      
      return {
        name: item.Key,
        path: `/api/backups/download/${item.Key}`,
        size: item.Size,
        created: item.LastModified,
        sizeFormatted
      };
    })
    .sort((a, b) => b.created - a.created); // Sort newest to oldest
    
    return backups;
  } catch (error) {
    console.error('Error listing backups from S3:', error);
    throw error;
  }
}

/**
 * Get a specific backup file from MinIO S3
 * @param {string} filename - Filename to retrieve
 * @returns {Promise<Buffer>} - File data as buffer
 */
async function getBackupFromS3(filename) {
  try {
    // Setup parameters
    const params = {
      Bucket: minioBucket,
      Key: filename
    };
    
    // Get object from S3
    const command = new GetObjectCommand(params);
    const response = await s3Client.send(command);
    
    // Convert the readable stream to a buffer
    return streamToBuffer(response.Body);
  } catch (error) {
    console.error(`Error getting backup from S3: ${filename}`, error);
    throw error;
  }
}

/**
 * Delete a backup file from MinIO S3
 * @param {string} filename - Filename to delete
 * @returns {Promise<{success: boolean}>} - Object with success status
 */
async function deleteBackupFromS3(filename) {
  try {
    // Setup parameters
    const params = {
      Bucket: minioBucket,
      Key: filename
    };
    
    // Delete from S3
    const command = new DeleteObjectCommand(params);
    await s3Client.send(command);
    
    console.log(`Successfully deleted backup from S3: ${filename}`);
    return { success: true };
  } catch (error) {
    console.error(`Error deleting backup from S3: ${filename}`, error);
    throw error;
  }
}

/**
 * Helper function to convert a stream to a buffer
 * @param {ReadableStream} stream - Stream to convert
 * @returns {Promise<Buffer>} - Buffer containing stream data
 */
async function streamToBuffer(readableStream) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    readableStream.on('data', (chunk) => chunks.push(chunk));
    readableStream.on('end', () => resolve(Buffer.concat(chunks)));
    readableStream.on('error', reject);
  });
}

module.exports = {
  uploadBackupToS3,
  listBackupsFromS3,
  getBackupFromS3,
  deleteBackupFromS3
}; 