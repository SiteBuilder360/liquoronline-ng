import { createContext, useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  loginAdmin, 
  logoutAdmin, 
  checkAdminAuth, 
  getAdminInfo, 
  verifyTwoFactorCode,
  verifyAuthenticatorLogin
} from '../utils/adminAuth';

// Create context
const AdminAuthContext = createContext();

// Admin auth provider component
export const AdminAuthProvider = ({ children }) => {
  // Get admin info from sessionStorage but make sure we include role
  const initialAdmin = getAdminInfo();
  console.log('Initial admin info from sessionStorage:', initialAdmin);
  
  // Verify that admin info includes a role
  if (initialAdmin && !initialAdmin.role) {
    console.warn('No role found in admin info from sessionStorage, setting default role "admin"');
    initialAdmin.role = 'admin';
  }
  
  const [admin, setAdmin] = useState(initialAdmin);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Check authentication status on mount
  useEffect(() => {
    const verifyAuth = async () => {
      try {
        setLoading(true);
        console.log('Verifying admin authentication...');
        const response = await checkAdminAuth();
        console.log('Admin auth verified:', response);
        
        // Make sure we capture the role from the response
        if (response.admin && response.admin.role) {
          console.log('Admin role verified:', response.admin.role);
          
          // Ensure we update the admin state with complete data including role
          setAdmin({
            ...response.admin,
            role: response.admin.role
          });
        } else if (response.admin) {
          console.warn('Admin authenticated but role missing, setting default role');
          setAdmin({
            ...response.admin,
            role: 'admin' // Default role
          });
        } else {
          setAdmin(null);
        }
        
        setError(null);
      } catch (err) {
        console.error('Admin auth verification error:', err);
        setAdmin(null);
        // Don't set error on initial load as it might be normal for user to not be logged in
      } finally {
        setLoading(false);
      }
    };

    verifyAuth();
  }, []);

  // Login function
  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      console.log('AdminAuthContext: Attempting login for', credentials.username);
      const response = await loginAdmin(credentials);
      
      // Handle 2FA requirement
      if (response.requiresTwoFactor) {
        console.log('AdminAuthContext: 2FA required');
        return response; // Return the 2FA requirement data
      }
      
      // Normal login flow - admin is now authenticated
      console.log('AdminAuthContext: Login successful, admin data:', response.admin);
      
      // Make sure role is captured
      if (response.admin && response.admin.role) {
        console.log('AdminAuthContext: Admin role:', response.admin.role);
        
        // Ensure role is properly set in state
        setAdmin({
          ...response.admin,
          role: response.admin.role
        });
      } else if (response.admin) {
        console.warn('AdminAuthContext: No role specified, defaulting to "admin"');
        setAdmin({
          ...response.admin,
          role: 'admin' // Default role
        });
      }
      
      return { success: true, admin: response.admin };
    } catch (err) {
      console.error('AdminAuthContext: Login error:', err);
      setError(err.message);
      // Return a consistent error object
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };
  
  // 2FA Verification function
  const verify2FA = async (verificationData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await verifyTwoFactorCode(verificationData);
      
      if (response.success && response.admin) {
        // Ensure role is properly set in admin state
        if (response.admin.role) {
          console.log('AdminAuthContext: 2FA verified with role:', response.admin.role);
          setAdmin({
            ...response.admin,
            role: response.admin.role
          });
        } else {
          console.warn('AdminAuthContext: No role in 2FA response, defaulting to "admin"');
          setAdmin({
            ...response.admin,
            role: 'admin' // Default role
          });
        }
      }
      
      return response;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Authenticator app verification function
  const verifyAuthenticator = async (verificationData) => {
    try {
      setLoading(true);
      setError(null);
      const response = await verifyAuthenticatorLogin(verificationData);
      
      if (response.success && response.admin) {
        // Ensure role is properly set in admin state
        if (response.admin.role) {
          console.log('AdminAuthContext: Authenticator verified with role:', response.admin.role);
          setAdmin({
            ...response.admin,
            role: response.admin.role
          });
        } else {
          console.warn('AdminAuthContext: No role in authenticator response, defaulting to "admin"');
          setAdmin({
            ...response.admin,
            role: 'admin' // Default role
          });
        }
      }
      
      return response;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  // Logout function
  const logout = async () => {
    try {
      setLoading(true);
      await logoutAdmin();
      setAdmin(null);
      navigate('/admin');
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Refresh admin data function
  const refreshAdmin = async () => {
    try {
      setLoading(true);
      const response = await checkAdminAuth();
      setAdmin(response.admin);
      setError(null);
      return response.admin;
    } catch (err) {
      console.error('Refresh admin error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Context value
  const value = {
    admin,
    isAuthenticated: !!admin,
    loading,
    error,
    login,
    verify2FA,
    verifyAuthenticator,
    logout,
    refreshAdmin
  };

  return (
    <AdminAuthContext.Provider value={value}>
      {children}
    </AdminAuthContext.Provider>
  );
};

// Custom hook to use the admin auth context
export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider');
  }
  return context;
}; 