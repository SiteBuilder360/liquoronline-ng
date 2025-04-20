// API URL
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

/**
 * Handle API errors and extract error messages
 * @param {Response} response - Fetch response object
 * @returns {Promise} - Promise that resolves to error data
 */
const handleApiError = async (response) => {
  const contentType = response.headers.get('content-type');
  if (contentType && contentType.includes('application/json')) {
    const errorData = await response.json();
    
    // Handle validation errors from express-validator or custom server errors
    if (errorData.errors && Array.isArray(errorData.errors)) {
      // Format validation errors to be more user-friendly
      const errorMap = {};
      let primaryErrorMessage = errorData.message || 'Validation failed';
      
      errorData.errors.forEach(err => {
        errorMap[err.field] = err.message;
        
        // Set better primary error message based on field
        if (err.field === 'username' && err.message.includes('does not exist')) {
          primaryErrorMessage = 'Account not found. Please check your username/email or register for a new account.';
        } else if (err.field === 'password' && err.message.includes('incorrect')) {
          primaryErrorMessage = 'Incorrect password. Please try again or reset your password.';
        } else if (err.field === 'username' && err.message.includes('already exists')) {
          primaryErrorMessage = `Username "${err.message.split('"')[1]}" is already taken. Please choose another.`;
        } else if (err.field === 'email' && err.message.includes('already exists')) {
          primaryErrorMessage = `Email "${err.message.split('"')[1]}" is already registered. Please use a different email or login to your account.`;
        }
      });
      
      // Create error with additional field-specific error information
      const error = new Error(primaryErrorMessage);
      error.validation = errorMap;
      error.validationErrors = errorData.errors;
      throw error;
    }
    
    // Handle specific authentication errors
    if (response.status === 401) {
      // Extract field from error if possible for more specific message
      let errorMessage = 'Invalid credentials. Please check your username/email and password.';
      let errorField = '';
      
      if (errorData.message) {
        if (errorData.message.includes('User not found')) {
          errorMessage = 'Account not found. Please check your username/email or register for a new account.';
          errorField = 'username';
        } else if (errorData.message.includes('Incorrect password')) {
          errorMessage = 'Incorrect password. Please try again or reset your password.';
          errorField = 'password';
        }
      }
      
      const error = new Error(errorMessage);
      if (errorData.errors) {
        const errorMap = {};
        // Convert any error format to our validation map
        if (Array.isArray(errorData.errors)) {
          errorData.errors.forEach(err => {
            errorMap[err.field] = err.message;
            if (err.field === 'username' || err.field === 'password') {
              errorField = err.field;
            }
          });
        } else if (typeof errorData.errors === 'object') {
          Object.keys(errorData.errors).forEach(key => {
            errorMap[key] = errorData.errors[key];
            if (key === 'username' || key === 'password') {
              errorField = key;
            }
          });
        }
        error.validation = errorMap;
      } else if (errorField) {
        // If we determined a field but don't have validation data
        error.validation = { [errorField]: errorMessage };
      }
      throw error;
    }
    
    throw new Error(errorData.message || `Error: ${response.status}`);
  }
  
  // For non-JSON responses or network errors
  if (response.status === 401) {
    throw new Error('Invalid username or password. Please check your credentials and try again.');
  } else if (response.status === 400) {
    throw new Error('Please check your input and try again.');
  } else if (response.status === 500) {
    throw new Error('Server error. Please try again later.');
  }
  
  throw new Error(`Request failed with status ${response.status}`);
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