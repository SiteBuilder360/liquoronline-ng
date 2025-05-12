// Sales Representative auth utility functions
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

/**
 * Login sales representative with username/email and password
 * @param {Object} credentials - Sales Representative credentials
 * @param {string} credentials.username - Username or email
 * @param {string} credentials.password - Password
 * @returns {Promise<Object>} - Sales Rep data or error and 2FA status
 */
export const loginSalesRep = async (credentials) => {
  try {
    const response = await fetch(`${API_URL}/sales-rep/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify(credentials),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Login failed');
    }

    // Check if 2FA verification is required
    if (data.requiresTwoFactor) {
      // Return the 2FA requirement status and email for verification
      return {
        requiresTwoFactor: true,
        email: data.email,
        emailMasked: data.emailMasked,
        twoFactorMethod: data.twoFactorMethod || 'email',
        message: data.message
      };
    }

    // Store sales rep info in localStorage for UI purposes
    // (actual authentication is handled by httpOnly cookie)
    localStorage.setItem('salesRepInfo', JSON.stringify({
      id: data.salesRep.id,
      username: data.salesRep.username,
      email: data.salesRep.email,
      lastLogin: data.salesRep.lastLogin
    }));

    return data;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

/**
 * Verify 2FA code for sales representative
 * @param {Object} data - Verification data
 * @param {string} data.email - Email
 * @param {string} data.code - Verification code
 * @returns {Promise<Object>} - Sales Rep data or error
 */
export const verifySalesRepTwoFactorCode = async (data) => {
  try {
    const response = await fetch(`${API_URL}/sales-rep/verify-2fa`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || 'Verification failed');
    }

    // Store sales rep info in localStorage
    if (responseData.success && responseData.salesRep) {
      localStorage.setItem('salesRepInfo', JSON.stringify({
        id: responseData.salesRep.id,
        username: responseData.salesRep.username,
        email: responseData.salesRep.email,
        lastLogin: responseData.salesRep.lastLogin
      }));
    }

    return responseData;
  } catch (error) {
    console.error('2FA verification error:', error);
    throw error;
  }
};

/**
 * Verify authenticator app code for sales representative
 * @param {Object} data - Verification data
 * @param {string} data.email - Email
 * @param {string} data.token - Authenticator code
 * @returns {Promise<Object>} - Sales Rep data or error
 */
export const verifySalesRepAuthenticator = async (data) => {
  try {
    const response = await fetch(`${API_URL}/sales-rep/verify-authenticator`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify(data),
    });

    const responseData = await response.json();

    if (!response.ok) {
      throw new Error(responseData.message || 'Authenticator verification failed');
    }

    // Store sales rep info in localStorage
    if (responseData.success && responseData.salesRep) {
      localStorage.setItem('salesRepInfo', JSON.stringify({
        id: responseData.salesRep.id,
        username: responseData.salesRep.username,
        email: responseData.salesRep.email,
        lastLogin: responseData.salesRep.lastLogin
      }));
    }

    return responseData;
  } catch (error) {
    console.error('Authenticator verification error:', error);
    throw error;
  }
};

/**
 * Check if sales representative is authenticated
 * @returns {Promise<Object>} - Sales Rep data or error
 */
export const checkSalesRepAuth = async () => {
  try {
    const response = await fetch(`${API_URL}/sales-rep/profile`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Authentication check failed');
    }

    // Update sales rep info in localStorage
    if (data.success && data.salesRep) {
      localStorage.setItem('salesRepInfo', JSON.stringify({
        id: data.salesRep.id,
        username: data.salesRep.username,
        email: data.salesRep.email,
        lastLogin: data.salesRep.lastLogin
      }));
    }

    return data;
  } catch (error) {
    console.error('Auth check error:', error);
    localStorage.removeItem('salesRepInfo');
    throw error;
  }
};

/**
 * Logout sales representative
 * @returns {Promise<Object>} - Success or error
 */
export const logoutSalesRep = async () => {
  try {
    const response = await fetch(`${API_URL}/sales-rep/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Logout failed');
    }

    // Remove sales rep info from localStorage
    localStorage.removeItem('salesRepInfo');

    return data;
  } catch (error) {
    console.error('Logout error:', error);
    // Attempt to remove local storage item anyway
    localStorage.removeItem('salesRepInfo');
    throw error;
  }
}; 