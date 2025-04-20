/**
 * Utility to help update all ext.same-assets.com URLs in the application to MinIO S3
 * 
 * This file contains helper functions to ensure consistent URL handling
 * throughout the application for the transition from Cloudinary to MinIO S3.
 */

import { convertToMinIOUrl } from './imageHelper';

/**
 * Updates image URLs in a component's props or state
 * @param {Object} object - The object containing image URLs to update
 * @returns {Object} - The updated object with MinIO URLs
 */
export const updateImageUrls = (object) => {
  if (!object || typeof object !== 'object') {
    return object;
  }
  
  // Handle arrays
  if (Array.isArray(object)) {
    return object.map(item => updateImageUrls(item));
  }
  
  // Handle objects
  const updatedObject = {};
  
  for (const [key, value] of Object.entries(object)) {
    if (typeof value === 'string' && value.includes('ext.same-assets.com')) {
      updatedObject[key] = convertToMinIOUrl(value);
    } else if (typeof value === 'object' && value !== null) {
      updatedObject[key] = updateImageUrls(value);
    } else {
      updatedObject[key] = value;
    }
  }
  
  return updatedObject;
};

/**
 * React hook that transforms image URLs in props
 * @param {Object} props - Component props that may contain image URLs
 * @returns {Object} - Updated props with MinIO URLs
 */
export const useMinioUrls = (props) => {
  return updateImageUrls(props);
};

/**
 * Creates image elements with MinIO URLs
 * @param {string} url - Original image URL
 * @param {Object} props - Additional image props
 * @returns {JSX.Element} - Image element with MinIO URL
 */
export const MinioImage = ({ src, alt, ...props }) => {
  const minioSrc = convertToMinIOUrl(src);
  return <img src={minioSrc} alt={alt} {...props} />;
};

/**
 * Utility for use in CSS-in-JS libraries to convert background URLs
 * @param {string} url - Original URL
 * @returns {string} - CSS string with MinIO URL
 */
export const minioBackgroundUrl = (url) => {
  return `url(${convertToMinIOUrl(url)})`;
};

export default {
  updateImageUrls,
  useMinioUrls,
  MinioImage,
  minioBackgroundUrl
}; 