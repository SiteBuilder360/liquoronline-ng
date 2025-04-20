/**
 * Helper functions for handling image URLs with MinIO S3
 * @param {string} url - The original URL
 * @returns {string} - The transformed URL
 */
export const convertToMinIOUrl = (url) => {
  if (!url) return '';
  
  // Get MinIO configuration from environment
  const minioBaseUrl = import.meta.env.VITE_MINIO_BASE_URL || '';
  
  // Check if the URL is already a MinIO URL
  if (minioBaseUrl && url.includes(minioBaseUrl)) {
    return url;
  }
  
  // If we have a full URL and a MinIO base URL is configured, use the filename with MinIO
  if (url.startsWith('http') && minioBaseUrl) {
    // Extract the filename from the URL
    const parts = url.split('/');
    const filename = parts[parts.length - 1];
    
    // Return the MinIO URL
    return `${minioBaseUrl}/${filename}`;
  }
  
  // Return the original URL if it's not convertible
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
    const minioBaseUrl = import.meta.env.VITE_MINIO_BASE_URL || '';
    return minioBaseUrl ? `${minioBaseUrl}/placeholder.png` : '';
  }
  
  return convertToMinIOUrl(originalUrl);
}; 