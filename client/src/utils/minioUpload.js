/**
 * Uploads an image to MinIO S3 using the provided credentials
 * @param {File} file - The image file to upload
 * @returns {Promise<string>} - The URL of the uploaded image
 */
export const uploadToMinIO = async (file) => {
  try {
    console.log('Starting MinIO upload for file:', file.name, 'type:', file.type);
    
    // Use server-side upload by default to avoid CORS and permission issues
    return await uploadViaServer(file);
    
  } catch (error) {
    console.error('Error in uploadToMinIO:', error);
    throw new Error(`Failed to upload image to MinIO S3: ${error.message}`);
  }
};

/**
 * Server-side upload function to upload through the server
 * @param {File} file - The image file to upload 
 * @returns {Promise<string>} - The URL of the uploaded image
 */
async function uploadViaServer(file) {
  console.log('Using server-side upload...');
  
  // Create a FormData object to send the file
  const formData = new FormData();
  formData.append('file', file);
  
  // Add file metadata
  formData.append('contentType', file.type);
  formData.append('fileName', file.name);
  
  console.log('Uploading file via server:', {
    name: file.name,
    type: file.type,
    size: file.size
  });
  
  // Send the file to the server-side upload endpoint
  const response = await fetch('/api/upload/upload', {
    method: 'POST',
    body: formData,
  });
  
  if (!response.ok) {
    let errorMessage = '';
    try {
      const errorData = await response.json();
      errorMessage = errorData.error || response.statusText;
    } catch (e) {
      errorMessage = `Status ${response.status}: ${response.statusText}`;
    }
    console.error('Server-side upload failed:', errorMessage);
    throw new Error(`Server-side upload failed: ${errorMessage}`);
  }
  
  const data = await response.json();
  console.log('Server-side upload successful, URL:', data.publicUrl);
  return data.publicUrl;
}

/**
 * Tests if MinIO S3 is accessible (for debugging)
 * @returns {Promise<boolean>} - Whether the S3 service is accessible
 */
export const testMinIOConnection = async () => {
  try {
    const response = await fetch('/api/upload/test-connection', {
      method: 'GET',
    });
    
    console.log('MinIO connection test response status:', response.status);
    
    if (response.ok) {
      const data = await response.json();
      console.log('MinIO connection test result:', data);
      return true;
    }
    
    const errorData = await response.json();
    console.error('MinIO connection test failed:', errorData);
    return false;
  } catch (error) {
    console.error('Error testing MinIO connection:', error);
    return false;
  }
}; 