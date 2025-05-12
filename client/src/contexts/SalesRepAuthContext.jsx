import { createContext, useState, useContext, useEffect } from 'react';
import { loginSalesRep, checkSalesRepAuth, logoutSalesRep, verifySalesRepTwoFactorCode, verifySalesRepAuthenticator } from '../utils/salesRepAuth';

// Create context
const SalesRepAuthContext = createContext();

// Create provider component
export const SalesRepAuthProvider = ({ children }) => {
  const [salesRep, setSalesRep] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Check if salesRep is already authenticated
  useEffect(() => {
    const checkAuth = async () => {
      try {
        setLoading(true);
        const authResponse = await checkSalesRepAuth();
        
        if (authResponse.success) {
          setSalesRep(authResponse.salesRep);
          setIsAuthenticated(true);
          
          // Store sales rep info in localStorage for UI purposes
          localStorage.setItem('salesRepInfo', JSON.stringify({
            id: authResponse.salesRep.id,
            username: authResponse.salesRep.username,
            email: authResponse.salesRep.email,
            lastLogin: authResponse.salesRep.lastLogin
          }));
        } else {
          setSalesRep(null);
          setIsAuthenticated(false);
          localStorage.removeItem('salesRepInfo');
        }
      } catch (err) {
        console.error('Auth check error:', err);
        setSalesRep(null);
        setIsAuthenticated(false);
        localStorage.removeItem('salesRepInfo');
      } finally {
        setLoading(false);
      }
    };
    
    checkAuth();
  }, []);
  
  // Login function
  const login = async (credentials) => {
    try {
      setLoading(true);
      setError(null);
      const response = await loginSalesRep(credentials);
      
      // Handle 2FA requirement
      if (response.requiresTwoFactor) {
        return response; // Return the 2FA requirement data
      }
      
      // Normal login flow - salesRep is now authenticated
      setSalesRep(response.salesRep);
      setIsAuthenticated(true);
      
      // Store rep info in localStorage for UI purposes
      if (response.salesRep) {
        localStorage.setItem('salesRepInfo', JSON.stringify({
          id: response.salesRep.id,
          username: response.salesRep.username,
          email: response.salesRep.email,
          lastLogin: response.salesRep.lastLogin
        }));
      }
      
      return response;
    } catch (err) {
      setError(err.message);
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
      const response = await verifySalesRepTwoFactorCode(verificationData);
      
      if (response.success && response.salesRep) {
        // Update auth state with the salesRep info
        setSalesRep(response.salesRep);
        setIsAuthenticated(true);
        
        // Store rep info in localStorage for UI purposes
        localStorage.setItem('salesRepInfo', JSON.stringify({
          id: response.salesRep.id,
          username: response.salesRep.username,
          email: response.salesRep.email,
          lastLogin: response.salesRep.lastLogin
        }));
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
      const response = await verifySalesRepAuthenticator(verificationData);
      
      if (response.success && response.salesRep) {
        // Update auth state with the salesRep info
        setSalesRep(response.salesRep);
        setIsAuthenticated(true);
        
        // Store rep info in localStorage for UI purposes
        localStorage.setItem('salesRepInfo', JSON.stringify({
          id: response.salesRep.id,
          username: response.salesRep.username,
          email: response.salesRep.email,
          lastLogin: response.salesRep.lastLogin
        }));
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
      await logoutSalesRep();
      setSalesRep(null);
      setIsAuthenticated(false);
      localStorage.removeItem('salesRepInfo');
      return { success: true };
    } catch (err) {
      console.error('Logout error:', err);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <SalesRepAuthContext.Provider
      value={{
        salesRep,
        isAuthenticated,
        loading,
        error,
        login,
        logout,
        verify2FA,
        verifyAuthenticator
      }}
    >
      {children}
    </SalesRepAuthContext.Provider>
  );
};

// Custom hook to use the salesRep auth context
export const useSalesRepAuth = () => {
  const context = useContext(SalesRepAuthContext);
  if (!context) {
    throw new Error('useSalesRepAuth must be used within a SalesRepAuthProvider');
  }
  return context;
}; 