// API URL
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

/**
 * Handle API errors and extract error messages
 * @param {Response} response - Fetch response object
 * @returns {Promise} - Promise that resolves to error data
 */
const handleApiError = async (response) => {
  try {
    const errorData = await response.json();
    
    // Check if there are field-specific validation errors
    if (errorData.errors && Array.isArray(errorData.errors)) {
      // Create validation object with field names as keys
      const validation = {};
      
      // Process each error
      errorData.errors.forEach(err => {
        // Set validation error message
        validation[err.field] = err.message;
        
        // Create more helpful error messages for common issues
        if (err.field === 'email' && err.message.includes('already exists')) {
          errorData.message = `The email address is already registered. Please login or use a different email.`;
        }
      });
      
      throw {
        message: errorData.message || 'Request failed',
        status: response.status,
        validation
      };
    }
    
    // Generic error with message
    throw {
      message: errorData.message || 'Request failed',
      status: response.status
    };
  } catch (error) {
    // If the response couldn't be parsed as JSON
    if (!error.message) {
      error.message = `Request failed with status: ${response.status}`;
    }
    throw error;
  }
};

/**
 * Login a user
 * @param {Object} credentials - User credentials (username/email, password)
 * @returns {Promise} - Promise that resolves to the response data
 */
export const loginUser = async (credentials) => {
  try {
    const response = await fetch(`${API_URL}/users/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify(credentials)
    });

    if (!response.ok) {
      return handleApiError(response);
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
};

/**
 * Register a new user
 * @param {Object} userData - User data (username, email, password)
 * @returns {Promise} - Promise that resolves to the response data
 */
export const registerUser = async (userData) => {
  try {
    const response = await fetch(`${API_URL}/users/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify(userData)
    });

    if (!response.ok) {
      return handleApiError(response);
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
};

/**
 * Logout the current user
 * @returns {Promise} - Promise that resolves when logout is successful
 */
export const logoutUser = async () => {
  try {
    const response = await fetch(`${API_URL}/users/logout`, {
      method: 'POST',
      credentials: 'include' // Include cookies
    });

    if (!response.ok) {
      return handleApiError(response);
    }

    return true;
  } catch (error) {
    throw error;
  }
};

/**
 * Check if user is authenticated
 * @returns {Promise} - Promise that resolves to the response data
 */
export const checkUserAuth = async () => {
  try {
    const response = await fetch(`${API_URL}/users/check-auth`, {
      method: 'GET',
      credentials: 'include' // Include cookies
    });

    if (!response.ok) {
      return handleApiError(response);
    }

    return await response.json();
  } catch (error) {
    throw error;
  }
};

/**
 * Get current user info from localStorage
 * @returns {Object|null} - User information or null if not found
 */
export const getUserInfo = () => {
  try {
    const userString = localStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  } catch (error) {
    console.error('Error getting user info from localStorage:', error);
    return null;
  }
};

/**
 * Save user info to localStorage
 * @param {Object} user - User information
 */
export const saveUserInfo = (user) => {
  try {
    localStorage.setItem('user', JSON.stringify(user));
  } catch (error) {
    console.error('Error saving user info to localStorage:', error);
  }
};

/**
 * Remove user info from localStorage
 */
export const removeUserInfo = () => {
  try {
    localStorage.removeItem('user');
  } catch (error) {
    console.error('Error removing user info from localStorage:', error);
  }
};

/**
 * Save auth token to localStorage
 * @param {string} token - Authentication token
 */
export const saveAuthToken = (token) => {
  try {
    localStorage.setItem('authToken', token);
  } catch (error) {
    console.error('Error saving auth token to localStorage:', error);
  }
};

/**
 * Get auth token from localStorage
 * @returns {string|null} - Auth token or null if not found
 */
export const getAuthToken = () => {
  try {
    return localStorage.getItem('authToken');
  } catch (error) {
    console.error('Error getting auth token from localStorage:', error);
    return null;
  }
};

/**
 * Remove auth token from localStorage
 */
export const removeAuthToken = () => {
  try {
    localStorage.removeItem('authToken');
  } catch (error) {
    console.error('Error removing auth token from localStorage:', error);
  }
}; 