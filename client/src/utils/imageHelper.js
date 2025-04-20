/**
 * Converts ext.same-assets.com URLs to MinIO S3 URLs
 * This helper utility centralizes URL transformations for consistent handling
 * @param {string} url - The original URL
 * @returns {string} - The transformed URL
 */
export const convertToMinIOUrl = (url) => {
  if (!url) return '';
  
  // Get MinIO configuration from environment
  const minioServer = import.meta.env.VITE_MINIO_SERVER || 'us-east1.s3.hosting360.ca';
  const minioBucket = import.meta.env.VITE_MINIO_BUCKET || 'liquoronline-ng-staging';
  
  // Check if the URL is already a MinIO URL
  if (url.includes(minioServer)) {
    return url;
  }
  
  // Check if the URL is an ext.same-assets.com URL
  if (url.includes('ext.same-assets.com')) {
    // Extract the filename from the URL
    const parts = url.split('/');
    const filename = parts[parts.length - 1];
    
    // Return the MinIO URL
    return `https://${minioServer}/${minioBucket}/${filename}`;
  }
  
  // Return the original URL if it's not an ext.same-assets.com URL
  return url;
};

/**
 * Helper function to check if URL is an image URL
 * @param {string} url - The URL to check
 * @returns {boolean} - True if the URL is an image URL
 */
export const isImageUrl = (url) => {
  if (!url) return false;
  
  // Extract file extension
  const extension = url.split('.').pop().toLowerCase();
  
  // Common image extensions
  const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'];
  
  return imageExtensions.includes(extension);
};

/**
 * Generate a fallback image URL if the original is not available
 * @param {string} originalUrl - The original image URL
 * @returns {string} - Either the original URL or a fallback
 */
export const getImageWithFallback = (originalUrl) => {
  if (!originalUrl) {
    // Generate a placeholder URL using the MinIO setup
    const minioServer = import.meta.env.VITE_MINIO_SERVER || 'us-east1.s3.hosting360.ca';
    const minioBucket = import.meta.env.VITE_MINIO_BUCKET || 'liquoronline-ng-staging';
    return `https://${minioServer}/${minioBucket}/placeholder.png`;
  }
  
  return convertToMinIOUrl(originalUrl);
}; 