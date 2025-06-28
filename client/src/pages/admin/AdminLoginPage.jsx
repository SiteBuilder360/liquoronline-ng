import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useSalesRepAuth } from '../../contexts/SalesRepAuthContext';
import { useUserAuth } from '../../contexts/UserAuthContext';
import { EnvelopeIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import { loginSuperAdmin } from '../../utils/adminAuth';
import Turnstile from '../../components/common/Turnstile';
import '../../styles/admin.css';
import axios from 'axios';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login: adminLogin, verify2FA: adminVerify2FA, verifyAuthenticator: adminVerifyAuthenticator, isAuthenticated: isAdminAuthenticated, loading: adminLoading, error: adminError, refreshAdmin } = useAdminAuth();
  const { login: salesRepLogin, verify2FA: salesRepVerify2FA, verifyAuthenticator: salesRepVerifyAuthenticator, isAuthenticated: isSalesRepAuthenticated, loading: salesRepLoading, error: salesRepError } = useSalesRepAuth();
  const { isAuthenticated: isUserAuthenticated } = useUserAuth();
  
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  const [twoFactorData, setTwoFactorData] = useState(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationError, setVerificationError] = useState(null);
  const [loginInProgress, setLoginInProgress] = useState(false);
  const [loginError, setLoginError] = useState(null);
  // Get initial tab from URL parameters, default to admin
  const initialTab = searchParams.get('tab') || 'admin';
  const [userType, setUserType] = useState(initialTab);
  const [activeTab, setActiveTab] = useState(initialTab);

  // Turnstile states
  const [showTurnstile, setShowTurnstile] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileError, setTurnstileError] = useState('');

  useEffect(() => {
    document.title = 'Admin Login - Liquor Online';
    
    // Redirect to dashboard if already authenticated as admin
    if (isAdminAuthenticated) {
      navigate('/admin/dashboard');
    }
    
    // Redirect to dashboard if authenticated as sales rep
    if (isSalesRepAuthenticated) {
      navigate('/admin/orders'); // Sales reps go directly to orders page
    }
    
    // Redirect to home if authenticated as a regular user
    if (isUserAuthenticated) {
      navigate('/');
    }
  }, [isAdminAuthenticated, isSalesRepAuthenticated, isUserAuthenticated, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setUserType(tab);
    setLoginError(null); // Clear any errors when switching tabs
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.username || !formData.password) {
      setLoginError('Please enter both username/email and password');
      return;
    }
    
    // Clear previous errors
    setLoginError(null);
    setTurnstileError('');
    
    // Show Turnstile if not already shown
    if (!showTurnstile) {
      setShowTurnstile(true);
      return;
    }
    
    // Validate Turnstile
    if (!turnstileToken.trim()) {
      setTurnstileError('Please complete the security verification');
      return;
    }
    
    try {
      setLoginInProgress(true);
      setVerificationError(null);
      
      console.log(`Login attempt as ${activeTab} with:`, { username: formData.username, password: '*'.repeat(formData.password.length) });
      
      // Based on active tab, try the appropriate login
      if (activeTab === 'admin') {
        // Admin login
        try {
          console.log('Trying admin login with:', formData.username);
          const adminResult = await adminLogin({
            username: formData.username,
            password: formData.password,
            'cf-turnstile-response': turnstileToken
          });
          
          console.log('Admin login result:', adminResult);
          
          if (adminResult && adminResult.requiresTwoFactor) {
            // Set 2FA verification data for admin
            console.log('2FA required for admin login');
            setTwoFactorData(adminResult);
            setUserType('admin');
            return;
          } else if (adminResult && adminResult.success) {
            // Admin login successful
            console.log('Admin login successful for:', formData.username, 'Role:', adminResult.admin?.role);
            
            // Navigate to the dashboard
            console.log('Navigating to admin dashboard');
            navigate('/admin/dashboard');
            return;
          } else if (adminResult && adminResult.error) {
            // Handle error from AdminAuthContext
            console.log('Admin login error:', adminResult.error);
            throw new Error(adminResult.error);
          } else {
            console.log('Admin login returned unexpected result:', adminResult);
            throw new Error('An unexpected error occurred');
          }
        } catch (adminErr) {
          console.error('Admin login error details:', adminErr);
          
          // Show appropriate error messages
          if (adminErr.message.includes('inactive')) {
            setLoginError('Your account is inactive. Please contact support for assistance.');
          } else if (adminErr.message.includes('Invalid credentials')) {
            setLoginError('Invalid username or password. Please double-check your credentials and try again.');
          } else if (adminErr.message.includes('network') || adminErr.message.includes('server')) {
            setLoginError(`Server error: ${adminErr.message}`);
          } else {
            setLoginError(`Error: ${adminErr.message || 'Login failed'}`);
          }
        }
      } else if (activeTab === 'sales') {
        // Sales rep login
        try {
          console.log('Trying sales rep login with:', formData.username);
          const salesResult = await salesRepLogin({
            username: formData.username,
            password: formData.password,
            'cf-turnstile-response': turnstileToken
          });
          
          console.log('Sales rep login result:', salesResult);
          
          if (salesResult && salesResult.requiresTwoFactor) {
            // Set 2FA verification data for sales rep
            console.log('2FA required for sales rep login');
            setTwoFactorData(salesResult);
            setUserType('sales');
            return;
          } else if (salesResult && salesResult.success) {
            // Sales rep login successful
            console.log('Sales rep login successful for:', formData.username);
            navigate('/admin/orders');
            return;
          } else if (salesResult && salesResult.error) {
            // Handle error from SalesRepAuthContext
            console.log('Sales rep login error:', salesResult.error);
            throw new Error(salesResult.error);
          } else {
            console.log('Sales rep login returned unexpected result:', salesResult);
            throw new Error('An unexpected error occurred');
          }
        } catch (salesErr) {
          console.error('Sales rep login error details:', salesErr);
          
          // Show appropriate error messages
          if (salesErr.message.includes('inactive')) {
            setLoginError('Your account is inactive. Please contact support for assistance.');
          } else if (salesErr.message.includes('Invalid credentials')) {
            setLoginError('Invalid username or password. Please double-check your credentials and try again.');
          } else if (salesErr.message.includes('network') || salesErr.message.includes('server')) {
            setLoginError(`Server error: ${salesErr.message}`);
          } else {
            setLoginError(`Error: ${salesErr.message || 'Login failed'}`);
          }
        }
      } else if (activeTab === 'superadmin') {
        // Super Admin login
        try {
          console.log('Trying super admin login with:', formData.username);
          const superAdminResult = await loginSuperAdmin({
            username: formData.username,
            password: formData.password,
            'cf-turnstile-response': turnstileToken
          });
          
          console.log('Super Admin login result:', superAdminResult);
          
          if (superAdminResult && superAdminResult.requiresTwoFactor) {
            // Set 2FA verification data for super admin
            console.log('2FA required for super admin login');
            setTwoFactorData(superAdminResult);
            setUserType('superadmin');
            return;
          } else if (superAdminResult && superAdminResult.success) {
            // Super Admin login successful, check role
            console.log('Super Admin login successful for:', formData.username, 'Role:', superAdminResult.admin?.role);
            
            if (superAdminResult.admin && superAdminResult.admin.role === 'superadmin') {
              console.log('Navigating to superadmin dashboard');
              
              // Refresh AdminAuthContext to recognize superadmin authentication
              try {
                await refreshAdmin();
                console.log('AdminAuthContext refreshed for superadmin');
              } catch (refreshError) {
                console.warn('Could not refresh AdminAuthContext:', refreshError);
              }
              
              navigate('/admin/dashboard');
            } else {
              // Not a superadmin
              console.log('Login successful but not a superadmin - role:', superAdminResult.admin?.role);
              setLoginError('You do not have Super Admin privileges. Please use the appropriate login tab.');
            }
            return;
          } else if (superAdminResult && superAdminResult.error) {
            // Handle error from Super Admin login
            console.log('Super Admin login error:', superAdminResult.error);
            throw new Error(superAdminResult.error);
          } else {
            console.log('Super Admin login returned unexpected result:', superAdminResult);
            throw new Error('An unexpected error occurred');
          }
        } catch (superAdminErr) {
          console.error('Super Admin login error details:', superAdminErr);
          
          // Show appropriate error messages
          if (superAdminErr.message.includes('inactive')) {
            setLoginError('Your account is inactive. Please contact support for assistance.');
          } else if (superAdminErr.message.includes('Invalid credentials')) {
            setLoginError('Invalid username or password. Please double-check your credentials and try again.');
          } else if (superAdminErr.message.includes('network') || superAdminErr.message.includes('server')) {
            setLoginError(`Server error: ${superAdminErr.message}`);
          } else {
            setLoginError(`Error: ${superAdminErr.message || 'Login failed'}`);
          }
        }
      }
    } catch (err) {
      console.error('General login error:', err);
      if (err.message && err.message.includes('verification')) {
        setTurnstileError(err.message);
        // Reset Turnstile on error
        setTurnstileToken('');
      } else {
      setLoginError(`Login error: ${err.message || 'Unknown error occurred'}`);
      }
    } finally {
      setLoginInProgress(false);
    }
  };

  const handleVerificationCodeChange = (e) => {
    setVerificationCode(e.target.value);
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    
    if (!verificationCode || verificationCode.length !== 6) {
      setVerificationError('Please enter a valid 6-digit verification code');
      return;
    }
    
    try {
      setLoginInProgress(true);
      setVerificationError(null);
      
      // Use appropriate verification function based on user type
      let result;
      if (userType === 'superadmin') {
        // For super admin, use the admin verify function but check role after
        result = await adminVerify2FA({
          email: twoFactorData.email,
          code: verificationCode
        });
      } else {
      const verifyFunction = userType === 'admin' ? adminVerify2FA : salesRepVerify2FA;
        result = await verifyFunction({
        email: twoFactorData.email,
        code: verificationCode
      });
      }
      
      if (result && result.success) {
        // Redirect to appropriate page
        if (userType === 'admin') {
          navigate('/admin/dashboard');
        } else if (userType === 'sales') {
          navigate('/admin/orders');
        } else if (userType === 'superadmin') {
          // Check the role directly from the API response
          if (result.admin && result.admin.role === 'superadmin') {
            console.log('Successfully verified as superadmin, navigating to dashboard');
            
            // Refresh AdminAuthContext to recognize superadmin authentication
            try {
              await refreshAdmin();
              console.log('AdminAuthContext refreshed for superadmin after 2FA');
            } catch (refreshError) {
              console.warn('Could not refresh AdminAuthContext after 2FA:', refreshError);
            }
            
            navigate('/admin/dashboard');
          } else {
            console.log('User is not a superadmin:', result.admin?.role);
            setVerificationError('You do not have Super Admin privileges. Please use the appropriate login tab.');
            resetTwoFactorVerification();
          }
        }
      } else {
        setVerificationError('Invalid verification code. Please try again.');
      }
    } catch (err) {
      console.error('Verification error:', err);
      setVerificationError('An error occurred during verification. Please try again.');
    } finally {
      setLoginInProgress(false);
    }
  };
  
  const handleVerifyAuthenticator = async (e) => {
    e.preventDefault();
    
    if (!verificationCode || verificationCode.length !== 6) {
      setVerificationError('Please enter a valid 6-digit authenticator code');
      return;
    }
    
    try {
      setLoginInProgress(true);
      setVerificationError(null);
      
      // Use appropriate verification function based on user type
      let result;
      if (userType === 'superadmin') {
        // For super admin, use the admin verify function but check role after
        result = await adminVerifyAuthenticator({
          email: twoFactorData.email,
          token: verificationCode
        });
      } else {
      const verifyFunction = userType === 'admin' ? adminVerifyAuthenticator : salesRepVerifyAuthenticator;
        result = await verifyFunction({
        email: twoFactorData.email,
        token: verificationCode
      });
      }
      
      if (result && result.success) {
        // Redirect to appropriate page
        if (userType === 'admin') {
          navigate('/admin/dashboard');
        } else if (userType === 'sales') {
          navigate('/admin/orders');
        } else if (userType === 'superadmin') {
          // Check the role directly from the API response
          if (result.admin && result.admin.role === 'superadmin') {
            console.log('Successfully verified as superadmin, navigating to dashboard');
            
            // Refresh AdminAuthContext to recognize superadmin authentication
            try {
              await refreshAdmin();
              console.log('AdminAuthContext refreshed for superadmin after authenticator');
            } catch (refreshError) {
              console.warn('Could not refresh AdminAuthContext after authenticator:', refreshError);
            }
            
            navigate('/admin/dashboard');
          } else {
            console.log('User is not a superadmin:', result.admin?.role);
            setVerificationError('You do not have Super Admin privileges. Please use the appropriate login tab.');
            resetTwoFactorVerification();
          }
        }
      } else {
        setVerificationError('Invalid authenticator code. Please try again.');
      }
    } catch (err) {
      console.error('Authenticator verification error:', err);
      setVerificationError('An error occurred during verification. Please try again.');
    } finally {
      setLoginInProgress(false);
    }
  };
  
  const resetTwoFactorVerification = () => {
    setTwoFactorData(null);
    setVerificationCode('');
    setVerificationError(null);
  };

  const handleForgotPassword = async (email) => {
    if (!email.trim()) {
      setLoginError('Please enter your email address');
      return;
    }

    setLoginInProgress(true);
    setLoginError(null);

    try {
      // Determine user type based on active tab
      let userType = "admin";
      if (activeTab === "superadmin") {
        userType = "superadmin";
      } else if (activeTab === "sales") {
        userType = "sales";
      }
      
      console.log('AdminLoginPage - activeTab:', activeTab, 'determined userType:', userType);

      // Check if user exists in the appropriate system
      let checkEndpoint = '';
      
      if (userType === 'sales') {
        checkEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/sales-rep/check-user-exists';
      } else {
        checkEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/admin/check-user-exists';
      }

      const checkResponse = await axios.post(checkEndpoint, {
        email,
        role: userType === 'superadmin' ? 'superadmin' : undefined
      });

      if (checkResponse.data.exists) {
        // User exists, navigate to forgot password page
        console.log('AdminLoginPage - navigating to forgot-password with userType:', userType);
        navigate("/admin/forgot-password", { 
          state: { 
            email, 
            userType 
          } 
        });
      } else {
        let errorMessage = '';
        if (userType === 'sales') {
          errorMessage = 'No sales representative account found with this email address.';
        } else if (userType === 'superadmin') {
          errorMessage = 'No super administrator account found with this email address.';
        } else {
          errorMessage = 'No administrator account found with this email address.';
        }
        setLoginError(errorMessage);
      }
    } catch (err) {
      console.error("Error checking user:", err.response?.data);
      setLoginError("An error occurred while checking your account. Please try again.");
    } finally {
      setLoginInProgress(false);
    }
  };

  return (
    <div className="admin-page min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div className="relative h-48 sm:h-56 md:h-64 lg:h-72 bg-black flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          {/* <img
            src="/assets/admin-logo.png"
            alt="Admin portal logo"
            className="h-16 mx-auto mb-6"
          /> */}
        </div>
        <div className="relative z-10 text-center px-4">
          <motion.h1
            className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-2 sm:mb-4 font-serif uppercase"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Admin Login
          </motion.h1>
          <motion.div
            className="flex items-center justify-center text-white/80 font-serif text-sm sm:text-base"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link to="/" className="hover:text-[#c0a483] animated-link">Home</Link>
            <span className="mx-1 sm:mx-2">›</span>
            <span className="font-medium">Admin</span>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-16">
        <motion.div 
          className="max-w-sm sm:max-w-md md:max-w-lg mx-auto bg-white p-4 sm:p-6 md:p-8 rounded-lg shadow-md border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          
          {twoFactorData ? (
            <div>
              <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-dark mb-4 sm:mb-6 text-center font-serif uppercase">
                Two-Factor Authentication
              </h2>
              
              {verificationError && (
                <motion.div 
                  className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <p className="font-serif">{verificationError}</p>
                </motion.div>
              )}
              
              <p className="text-center text-gray-600 mb-6 font-serif">
                {twoFactorData.twoFactorMethod === 'authenticator' ? (
                  <>Please enter the 6-digit code from your authenticator app.</>
                ) : (
                  <>A verification code has been sent to <span className="font-medium">{twoFactorData.emailMasked}</span>.</>
                )}
              </p>
              
              <form onSubmit={twoFactorData.twoFactorMethod === 'authenticator' ? handleVerifyAuthenticator : handleVerifyCode}>
                <div className="relative mb-6">
                  <div className="flex items-center">
                    {twoFactorData.twoFactorMethod === 'authenticator' ? (
                      <QrCodeIcon className="h-6 w-6 text-gray-400 mr-2" />
                    ) : (
                      <EnvelopeIcon className="h-6 w-6 text-gray-400 mr-2" />
                    )}
                    <input
                      type="text"
                      value={verificationCode}
                      onChange={handleVerificationCodeChange}
                      maxLength={6}
                      placeholder="Enter 6-digit code"
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-[#c0a483] focus:ring-2 focus:ring-[#c0a483]/20 transition-all duration-300"
                      disabled={loginInProgress}
                      required
                    />
                  </div>
                </div>
                
                <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                  <button
                    type="button"
                    onClick={resetTwoFactorVerification}
                    disabled={loginInProgress}
                    className="flex-1 border border-gray-300 text-gray-700 py-2 sm:py-3 text-sm sm:text-base uppercase font-serif transition-all duration-300 hover:bg-gray-100 disabled:bg-gray-200 rounded-md"
                  >
                    Back
                  </button>
                  <motion.button 
                    type="submit"
                    disabled={loginInProgress || verificationCode.length !== 6}
                    className="flex-1 bg-black text-white py-2 sm:py-3 text-sm sm:text-base uppercase font-serif transition-all duration-300 hover:bg-[#c0a483] disabled:bg-gray-400 rounded-md"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {loginInProgress ? 'Verifying...' : 'Verify'}
                  </motion.button>
                </div>
              </form>
            </div>
          ) : (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                {/* Login tabs */}
                <div className="flex border-b border-gray-200 mb-6 sm:mb-8">
                  <button
                    onClick={() => handleTabChange('admin')}
                    className={`flex-1 py-2 sm:py-3 font-serif uppercase text-center transition-colors duration-300 text-xs sm:text-sm px-1 ${
                      activeTab === 'admin'
                        ? 'text-[#c0a483] border-b-2 border-[#c0a483] font-medium'
                        : 'text-gray-500 hover:text-[#c0a483]'
                    }`}
                  >
                    <span className="hidden sm:inline">Administrator</span>
                    <span className="sm:hidden">Admin</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('sales')}
                    className={`flex-1 py-2 sm:py-3 font-serif uppercase text-center transition-colors duration-300 text-xs sm:text-sm px-1 ${
                      activeTab === 'sales'
                        ? 'text-[#c0a483] border-b-2 border-[#c0a483] font-medium'
                        : 'text-gray-500 hover:text-[#c0a483]'
                    }`}
                  >
                    <span className="hidden sm:inline">Sales Representative</span>
                    <span className="sm:hidden">Sales</span>
                  </button>
                  <button
                    onClick={() => handleTabChange('superadmin')}
                    className={`flex-1 py-2 sm:py-3 font-serif uppercase text-center transition-colors duration-300 text-xs sm:text-sm px-1 ${
                      activeTab === 'superadmin'
                        ? 'text-[#c0a483] border-b-2 border-[#c0a483] font-medium'
                        : 'text-gray-500 hover:text-[#c0a483]'
                    }`}
                  >
                    <span className="hidden sm:inline">Super Admin</span>
                    <span className="sm:hidden">Super</span>
                  </button>
                </div>
                
                <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-dark mb-4 sm:mb-6 text-center font-serif uppercase">
                  {activeTab === 'admin' 
                    ? 'Administrator Access' 
                    : activeTab === 'sales' 
                      ? 'Sales Rep Access' 
                      : 'Super Administrator Access'}
                </h2>
                
                {/* Display error message if there is one */}
                {loginError && (
                  <motion.div 
                    className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="font-serif">{loginError}</p>
                  </motion.div>
                )}
                
                <form onSubmit={handleSubmit}>
                  <div className="mb-4">
                    <label htmlFor="username" className="block text-gray-700 mb-2 font-serif">Username or Email</label>
                    <input 
                      type="text" 
                      id="username" 
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-[#c0a483] focus:ring-2 focus:ring-[#c0a483]/20 transition-all duration-300"
                      disabled={loginInProgress}
                      required
                    />
                  </div>
                  
                  <div className="mb-6">
                    <label htmlFor="password" className="block text-gray-700 mb-2 font-serif">Password</label>
                    <input 
                      type="password" 
                      id="password" 
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-[#c0a483] focus:ring-2 focus:ring-[#c0a483]/20 transition-all duration-300"
                      disabled={loginInProgress}
                      required
                    />
                  </div>
                  
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-3 sm:space-y-0">
                    <div className="flex items-center">
                      <input 
                        type="checkbox" 
                        id="rememberMe" 
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                        className="h-4 w-4 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                        disabled={loginInProgress}
                      />
                      <label htmlFor="rememberMe" className="ml-2 text-gray-700 font-serif text-sm sm:text-base">Remember me</label>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleForgotPassword(formData.username)}
                      className="text-[#c0a483] hover:text-black font-serif animated-link text-sm sm:text-base text-center sm:text-right bg-transparent border-none cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  
                  {/* Turnstile Component */}
                  <Turnstile
                    show={showTurnstile}
                    onCaptchaChange={setTurnstileToken}
                    error={turnstileError}
                  />
                  
                  <motion.button 
                    type="submit"
                    disabled={loginInProgress || (activeTab === 'admin' ? adminLoading : salesRepLoading)}
                    className="w-full bg-black text-white py-2 sm:py-3 text-sm sm:text-base uppercase font-serif transition-all duration-300 hover:bg-[#c0a483] disabled:bg-gray-400 rounded-md hover:shadow-md hover:-translate-y-1 active:translate-y-0"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {loginInProgress ? 'PROCESSING...' : showTurnstile ? 'VERIFY & LOGIN' : 'LOGIN'}
                  </motion.button>
                </form>
              </motion.div>

              <div className="mt-4 sm:mt-6">
                <p className="text-center text-gray-600 font-serif text-xs sm:text-sm px-2">
                  {activeTab === 'admin'
                    ? 'Login with your administrator credentials to access the admin panel.'
                    : activeTab === 'sales'
                      ? 'Login with your sales representative credentials to access the sales portal.'
                      : 'This login portal is for Super Administrators only. Requires elevated permissions.'}
                </p>
              </div>
            </>
          )}
          
          <div className="mt-4 sm:mt-6 text-center">
            <Link to="/" className="text-[#c0a483] hover:text-black font-serif animated-link text-sm sm:text-base">Return to Homepage</Link>
          </div>
          
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLoginPage; 