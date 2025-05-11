// API URL
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

/**
 * Request a login link to be sent to email
 * @param {string} email - User's email address
 * @returns {Promise} - Promise that resolves to the response data
 */
export const requestLoginLink = async (email) => {
  try {
    const response = await fetch(`${API_URL}/auth/email-link`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include', // Include cookies for CSRF protection
      body: JSON.stringify({ email })
    });

    if (!response.ok) {
      // Get error data from response
      let errorData;
      try {
        errorData = await response.json();
      } catch (e) {
        // If response is not JSON, use status text
        errorData = { message: response.statusText || 'Failed to send login email' };
      }
      
      throw {
        message: errorData.message || 'Failed to send login email',
        status: response.status
      };
    }

    return await response.json();
  } catch (error) {
    console.error('Error requesting login link:', error);
    throw error;
  }
};

/**
 * Verify a login token from email
 * @param {string} token - Login token from email
 * @returns {Promise} - Promise that resolves to the response data
 */
export const verifyLoginToken = async (token) => {
  try {
    const response = await fetch(`${API_URL}/auth/verify-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify({ token })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw {
        message: errorData.message || 'Invalid or expired login link',
        status: response.status
      };
    }

    return await response.json();
  } catch (error) {
    console.error('Error verifying login token:', error);
    throw error;
  }
}; 