// Admin auth utility functions
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

/**
 * Login admin with username/email and password
 * @param {Object} credentials - Admin credentials
 * @param {string} credentials.username - Username or email
 * @param {string} credentials.password - Password
 * @returns {Promise<Object>} - Admin data or error and 2FA status
 */
export const loginAdmin = async (credentials) => {
  try {
    console.log(`Attempting admin login for: ${credentials.username}`);
    
    const response = await fetch(`${API_URL}/admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify(credentials),
    });

    const data = await response.json();
    console.log('Admin login response:', data);

    if (!response.ok) {
      console.error('Admin login failed:', data.message);
      throw new Error(data.message || 'Login failed');
    }

    // Check if 2FA verification is required
    if (data.requiresTwoFactor) {
      console.log('2FA required for login');
      // Return the 2FA requirement status and email for verification
      return {
        requiresTwoFactor: true,
        email: data.email,
        emailMasked: data.emailMasked,
        twoFactorMethod: data.twoFactorMethod || 'email',
        message: data.message
      };
    }

    // Check if we have the admin data and role
    if (data.admin) {
      console.log('Admin login successful with role:', data.admin.role);
    } else {
      console.error('Admin data missing in response');
    }

    // Store admin info in sessionStorage for UI purposes
    // (actual authentication is handled by httpOnly cookie)
    const adminInfo = {
      id: data.admin.id,
      username: data.admin.username,
      email: data.admin.email,
      lastLogin: data.admin.lastLogin,
      role: data.admin.role // Make sure to include role
    };
    
    console.log('Storing admin info in sessionStorage:', adminInfo);
    sessionStorage.setItem('adminInfo', JSON.stringify(adminInfo));

    return { success: true, admin: data.admin };
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
};

/**
 * Verify 2FA code during login
 * @param {Object} verificationData - 2FA verification data
 * @param {string} verificationData.email - Admin email
 * @param {string} verificationData.code - 2FA verification code
 * @returns {Promise<Object>} - Admin data or error
 */
export const verifyTwoFactorCode = async (verificationData) => {
  try {
    console.log(`Verifying 2FA login code: ${verificationData.code} for email: ${verificationData.email}`);
    
    const response = await fetch(`${API_URL}/admin/2fa/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify({
        email: verificationData.email,
        code: verificationData.code
      }),
    });

    const data = await response.json();
    console.log('2FA verification response:', data);

    if (!response.ok) {
      throw new Error(data.msg || 'Verification failed');
    }

    // If verification successful for login, store admin info
    if (data.success && data.admin) {
      const adminInfo = {
        id: data.admin.id,
        username: data.admin.username,
        email: data.admin.email,
        lastLogin: data.admin.lastLogin,
        role: data.admin.role || 'admin' // Include role information
      };
      
      console.log('Storing admin info in sessionStorage:', adminInfo);
      sessionStorage.setItem('adminInfo', JSON.stringify(adminInfo));
    }

    return data;
  } catch (error) {
    console.error('2FA verification error:', error);
    throw error;
  }
};

/**
 * Verify authenticator app code during login
 * @param {Object} verificationData - 2FA verification data
 * @param {string} verificationData.email - Admin email
 * @param {string} verificationData.token - TOTP verification code
 * @returns {Promise<Object>} - Admin data or error
 */
export const verifyAuthenticatorLogin = async (verificationData) => {
  try {
    console.log(`Verifying authenticator login code for email: ${verificationData.email}`);
    
    const response = await fetch(`${API_URL}/admin/2fa/verify-login-authenticator`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify({
        email: verificationData.email,
        token: verificationData.token
      }),
    });

    const data = await response.json();
    console.log('Authenticator verification response:', data);

    if (!response.ok) {
      throw new Error(data.msg || 'Verification failed');
    }

    // If verification successful for login, store admin info
    if (data.success && data.admin) {
      const adminInfo = {
        id: data.admin.id,
        username: data.admin.username,
        email: data.admin.email,
        lastLogin: data.admin.lastLogin,
        role: data.admin.role || 'admin' // Include role information
      };
      
      console.log('Storing admin info in sessionStorage:', adminInfo);
      sessionStorage.setItem('adminInfo', JSON.stringify(adminInfo));
    }

    return data;
  } catch (error) {
    console.error('Authenticator verification error:', error);
    throw error;
  }
};

/**
 * Enable 2FA for admin account
 * @returns {Promise<Object>} - Response with verification details
 */
export const enableTwoFactor = async () => {
  try {
    console.log('Sending request to enable 2FA');
    const response = await fetch(`${API_URL}/admin/2fa/enable`, {
      method: 'POST',
      credentials: 'include', // Include cookies
    });

    const data = await response.json();
    console.log('2FA enable response:', data);

    if (!response.ok) {
      throw new Error(data.msg || 'Failed to enable 2FA');
    }

    return data;
  } catch (error) {
    console.error('Enable 2FA error:', error);
    throw error;
  }
};

/**
 * Set up authenticator app for 2FA
 * @returns {Promise<Object>} - Response with QR code and secret
 */
export const setupAuthenticator = async () => {
  try {
    console.log('Sending request to set up authenticator app');
    const response = await fetch(`${API_URL}/admin/2fa/setup-authenticator`, {
      method: 'POST',
      credentials: 'include', // Include cookies
    });

    const data = await response.json();
    console.log('Authenticator setup response:', data);

    if (!response.ok) {
      throw new Error(data.msg || 'Failed to set up authenticator');
    }

    return data;
  } catch (error) {
    console.error('Authenticator setup error:', error);
    throw error;
  }
};

/**
 * Verify authenticator app setup
 * @param {string} token - TOTP code from authenticator app
 * @returns {Promise<Object>} - Success response
 */
export const verifyAuthenticatorSetup = async (token) => {
  try {
    console.log(`Sending authenticator verification request with token: ${token}`);
    const response = await fetch(`${API_URL}/admin/2fa/verify-authenticator`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify({ token }),
    });

    const data = await response.json();
    console.log('Authenticator verification response:', data);

    if (!response.ok) {
      throw new Error(data.msg || 'Verification failed');
    }

    return data;
  } catch (error) {
    console.error('Authenticator verification error:', error);
    throw error;
  }
};

/**
 * Verify 2FA setup with code
 * @param {string} code - Verification code
 * @param {string} email - Admin email address
 * @returns {Promise<Object>} - Success response
 */
export const verifyTwoFactorSetup = async (code, email) => {
  try {
    console.log(`Sending 2FA verification request with code: ${code}, email: ${email}`);
    const response = await fetch(`${API_URL}/admin/2fa/verify`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify({
        code,
        email,
        setupMode: true
      }),
    });

    const data = await response.json();
    console.log('2FA verification response:', data);

    if (!response.ok) {
      throw new Error(data.msg || 'Verification failed');
    }

    return data;
  } catch (error) {
    console.error('2FA setup verification error:', error);
    throw error;
  }
};

/**
 * Disable 2FA for admin account
 * @param {string} password - Admin password for confirmation
 * @returns {Promise<Object>} - Success response
 */
export const disableTwoFactor = async (password) => {
  try {
    const response = await fetch(`${API_URL}/admin/2fa/disable`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify({ password }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.msg || 'Failed to disable 2FA');
    }

    return data;
  } catch (error) {
    console.error('Disable 2FA error:', error);
    throw error;
  }
};

/**
 * Logout admin
 * @returns {Promise<Object>} - Success message or error
 */
export const logoutAdmin = async () => {
  try {
    const response = await fetch(`${API_URL}/admin/logout`, {
      method: 'POST',
      credentials: 'include', // Include cookies
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || 'Logout failed');
    }

    // Clear sessionStorage
    sessionStorage.removeItem('adminInfo');

    return data;
  } catch (error) {
    console.error('Logout error:', error);
    throw error;
  }
};

/**
 * Check if admin is authenticated
 * @returns {Promise<Object>} - Admin data or error
 */
export const checkAdminAuth = async () => {
  try {
    console.log('Checking admin authentication status...');
    const response = await fetch(`${API_URL}/admin/me`, {
      method: 'GET',
      credentials: 'include', // Include cookies
    });

    const data = await response.json();
    console.log('Admin auth check response:', data);

    if (!response.ok) {
      console.error('Admin auth check failed:', data.message);
      throw new Error(data.message || 'Authentication check failed');
    }

    // Make sure the admin data includes all needed fields
    if (!data.admin) {
      console.error('Admin data missing in response');
      throw new Error('Admin data missing in response');
    }
    
    // Log the admin role and ensure it exists
    if (data.admin.role) {
      console.log('Admin role from server:', data.admin.role);
    } else {
      console.warn('No role specified in admin data, defaulting to "admin"');
      data.admin.role = 'admin'; // Default to admin if no role is provided
    }

    // Update sessionStorage with latest admin info including role
    const adminInfo = {
      id: data.admin.id,
      username: data.admin.username,
      email: data.admin.email,
      lastLogin: data.admin.lastLogin,
      role: data.admin.role // Make sure role is included
    };
    
    console.log('Storing updated admin info in sessionStorage:', adminInfo);
    sessionStorage.setItem('adminInfo', JSON.stringify(adminInfo));

    return data;
  } catch (error) {
    console.error('Auth check error:', error);
    // Clear sessionStorage on auth failure
    sessionStorage.removeItem('adminInfo');
    throw error;
  }
};

/**
 * Get admin info from sessionStorage
 * @returns {Object|null} - Admin info or null if not logged in
 */
export const getAdminInfo = () => {
  const adminInfo = sessionStorage.getItem('adminInfo');
  return adminInfo ? JSON.parse(adminInfo) : null;
};

/**
 * Login superadmin with username/email and password
 * @param {Object} credentials - Superadmin credentials
 * @param {string} credentials.username - Username or email
 * @param {string} credentials.password - Password
 * @returns {Promise<Object>} - Admin data or error and 2FA status
 */
export const loginSuperAdmin = async (credentials) => {
  try {
    console.log(`Attempting superadmin login for: ${credentials.username}`);
    
    const response = await fetch(`${API_URL}/super-admin/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      credentials: 'include', // Include cookies
      body: JSON.stringify(credentials),
    });

    const data = await response.json();
    console.log('Super Admin login response:', data);

    if (!response.ok) {
      console.error('Super Admin login failed:', data.message);
      throw new Error(data.message || 'Login failed');
    }

    // Check if 2FA verification is required
    if (data.requiresTwoFactor) {
      console.log('2FA required for superadmin login');
      // Return the 2FA requirement status and email for verification
      return {
        requiresTwoFactor: true,
        email: data.email,
        emailMasked: data.emailMasked,
        twoFactorMethod: data.twoFactorMethod || 'email',
        message: data.message
      };
    }

    // Check if we have the admin data and role
    if (data.admin) {
      console.log('Super Admin login successful with role:', data.admin.role);
    } else {
      console.error('Admin data missing in response');
    }

    // Store admin info in sessionStorage for UI purposes
    // (actual authentication is handled by httpOnly cookie)
    const adminInfo = {
      id: data.admin.id,
      username: data.admin.username,
      email: data.admin.email,
      lastLogin: data.admin.lastLogin,
      role: data.admin.role // Make sure to include role
    };
    
    console.log('Storing admin info in sessionStorage:', adminInfo);
    sessionStorage.setItem('adminInfo', JSON.stringify(adminInfo));

    return { success: true, admin: data.admin };
  } catch (error) {
    console.error('Super Admin login error:', error);
    throw error;
  }
}; 