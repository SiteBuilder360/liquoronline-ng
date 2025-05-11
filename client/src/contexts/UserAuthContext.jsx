import { createContext, useState, useContext, useEffect, useCallback, useMemo } from 'react';
import { 
  loginUser, 
  logoutUser, 
  checkUserAuth, 
  getUserInfo, 
  saveUserInfo, 
  removeUserInfo, 
  registerUser,
  saveAuthToken,
  getAuthToken,
  removeAuthToken
} from '../utils/userAuth';
import { googleLogin } from '../utils/googleAuth';

// Create context
const UserAuthContext = createContext();

// Export auth event names
export const AUTH_EVENTS = {
  LOGIN: 'login',
  LOGOUT: 'logout'
};

// Custom event for auth changes
export const authEvents = {
  emit: (eventName, data = {}) => {
    const event = new CustomEvent(`auth:${eventName}`, { detail: data });
    window.dispatchEvent(event);
  },
  on: (eventName, callback) => {
    window.addEventListener(`auth:${eventName}`, callback);
    return () => window.removeEventListener(`auth:${eventName}`, callback);
  }
};

// User auth provider component
export const UserAuthProvider = ({ children }) => {
  const [user, setUser] = useState(getUserInfo());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isInitialized, setIsInitialized] = useState(false);

  // Stable error clearing function
  const clearErrors = useCallback(() => {
    setError(null);
    setValidationErrors({});
  }, []);

  // Verify authentication on mount - only once
  useEffect(() => {
    let isMounted = true;
    
    if (!isInitialized) {
      const verifyAuth = async () => {
        try {
          setLoading(true);
          
          const response = await checkUserAuth();
          
          if (isMounted) {
            if (response.user) {
              setUser(response.user);
              saveUserInfo(response.user);
              
              // Save auth token if it exists in the response
              if (response.token) {
                saveAuthToken(response.token);
              }
            } else {
              setUser(null);
              removeUserInfo();
              removeAuthToken();
            }
            
            // Clear any stale errors
            clearErrors();
            setIsInitialized(true);
          }
        } catch (err) {
          console.error('Auth verification error:', err);
          
          if (isMounted) {
            setUser(null);
            removeUserInfo();
            removeAuthToken();
            setIsInitialized(true);
          }
        } finally {
          if (isMounted) {
            setLoading(false);
          }
        }
      };
      
      verifyAuth();
    }
    
    return () => {
      isMounted = false;
    };
  }, [isInitialized, clearErrors]);

  // Login function with stable callback reference
  const login = useCallback(async (credentials) => {
    // Avoid rerunning login if already loading
    if (loading) return false;
    
    try {
      setLoading(true);
      clearErrors();
      
      // Special case for email token login
      if (credentials.emailToken) {
        // We've already saved user info and token in VerifyLoginPage component
        // Just set the user state from localStorage to trigger context update
        const savedUser = getUserInfo();
        
        if (savedUser) {
          setUser(savedUser);
          
          // Emit login event
          authEvents.emit(AUTH_EVENTS.LOGIN, { user: savedUser });
          return true;
        }
        return false;
      }
      
      // Regular username/password login flow
      const response = await loginUser(credentials);
      
      if (response.user) {
        setUser(response.user);
        saveUserInfo(response.user);
        
        // Save auth token if it exists in the response
        if (response.token) {
          saveAuthToken(response.token);
        }
        
        // Emit login event
        authEvents.emit(AUTH_EVENTS.LOGIN, { user: response.user });
        return true;
      }
      return false;
    } catch (err) {
      console.error('Login error:', err);
      
      // Create state updates
      const errorMessage = err.message || 'Login failed';
      const validationObj = err.validation || {};
      
      // Get better error messages for common cases
      if (validationObj.username && validationObj.username.includes('does not exist')) {
        setError('This email doesn\'t exist. Please check your email or create a new account.');
      } else if (validationObj.password && validationObj.password.includes('incorrect')) {
        setError('The password you entered is incorrect. Please try again.');
      } else {
        setError(errorMessage);
      }
      
      // Only set validation errors if present
      if (Object.keys(validationObj).length > 0) {
        setValidationErrors(validationObj);
      }
      
      return false;
    } finally {
      setLoading(false);
    }
  }, [loading, clearErrors]);

  // Register function with stable callback reference
  const register = useCallback(async (userData) => {
    // Avoid rerunning if already loading
    if (loading) return false;
    
    try {
      setLoading(true);
      clearErrors();
      
      // Basic client-side validation
      if (!userData.username || !userData.email || !userData.password) {
        const missingFields = [];
        if (!userData.username) missingFields.push('full name');
        if (!userData.email) missingFields.push('email');
        if (!userData.password) missingFields.push('password');
        
        const errorMsg = `Please fill in all required fields: ${missingFields.join(', ')}`;
        setError(errorMsg);
        
        // Create validation object
        const validationObj = {};
        missingFields.forEach(field => {
          const fieldKey = field === 'full name' ? 'username' : field;
          validationObj[fieldKey] = `${field} is required`;
        });
        
        setValidationErrors(validationObj);
        return false;
      }
      
      // Email format validation
      if (userData.email && !userData.email.includes('@')) {
        setError('Please enter a valid email address');
        setValidationErrors({ email: 'Please enter a valid email address' });
        return false;
      }
      
      // Send registration request
      const response = await registerUser(userData);
      
      if (response.user) {
        setUser(response.user);
        saveUserInfo(response.user);
        clearErrors();
        
        // Save auth token if it exists in the response
        if (response.token) {
          saveAuthToken(response.token);
        }
        
        // Emit login event
        authEvents.emit(AUTH_EVENTS.LOGIN, { user: response.user });
        return true;
      }
      return false;
    } catch (err) {
      console.error('Registration error:', err);
      
      // Determine the best error message
      let errorMessage = 'Registration failed. Please try again.';
      const validationObj = err.validation || {};
      
      // Set specific error messages for common cases
      if (err.message && err.message.includes('already exists')) {
        errorMessage = err.message;
      } else if (validationObj.email && validationObj.email.includes('already exists')) {
        errorMessage = `Email "${userData.email}" is already registered. Please use a different email or login to your account.`;
      }
      
      setError(errorMessage);
      
      // Only set validation errors if present
      if (Object.keys(validationObj).length > 0) {
        setValidationErrors(validationObj);
      }
      
      return false;
    } finally {
      setLoading(false);
    }
  }, [loading, clearErrors]);

  // Logout function with stable callback reference
  const logout = useCallback(async () => {
    try {
      setLoading(true);
      await logoutUser();
      
      setUser(null);
      removeUserInfo();
      removeAuthToken();
      
      // Emit logout event
      authEvents.emit(AUTH_EVENTS.LOGOUT);
      
      // Don't use navigate here - let the component handle navigation
      return true;
    } catch (err) {
      console.error('Logout error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  }, []);

  // Google login with stable callback reference
  const loginWithGoogle = useCallback(async (tokenResponse) => {
    if (loading) return false;
    
    try {
      setLoading(true);
      clearErrors();
      
      const response = await googleLogin(tokenResponse.credential);
      
      if (response.user) {
        setUser(response.user);
        saveUserInfo(response.user);
        
        // Save auth token if it exists in the response
        if (response.token) {
          saveAuthToken(response.token);
        }
        
        // Emit login event
        authEvents.emit(AUTH_EVENTS.LOGIN, { user: response.user });
        return true;
      }
      return false;
    } catch (err) {
      console.error('Google login error:', err);
      setError(err.message || 'Google authentication failed');
      return false;
    } finally {
      setLoading(false);
    }
  }, [loading, clearErrors]);

  // Memoize context value to prevent unnecessary re-renders
  const contextValue = useMemo(() => ({
    user,
    isAuthenticated: !!user,
    loading,
    error,
    validationErrors,
    login,
    register,
    logout,
    clearErrors,
    loginWithGoogle,
    isInitialized
  }), [
    user,
    loading, 
    error, 
    validationErrors, 
    login, 
    register, 
    logout, 
    clearErrors, 
    loginWithGoogle,
    isInitialized
  ]);

  return (
    <UserAuthContext.Provider value={contextValue}>
      {children}
    </UserAuthContext.Provider>
  );
};

// Custom hook to use the user auth context
export const useUserAuth = () => {
  const context = useContext(UserAuthContext);
  if (!context) {
    throw new Error('useUserAuth must be used within a UserAuthProvider');
  }
  return context;
}; 