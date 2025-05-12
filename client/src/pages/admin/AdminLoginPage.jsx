import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useSalesRepAuth } from '../../contexts/SalesRepAuthContext';
import { useUserAuth } from '../../contexts/UserAuthContext';
import { EnvelopeIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import '../../styles/admin.css';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { login: adminLogin, verify2FA: adminVerify2FA, verifyAuthenticator: adminVerifyAuthenticator, isAuthenticated: isAdminAuthenticated, loading: adminLoading, error: adminError } = useAdminAuth();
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
  const [activeTab, setActiveTab] = useState('admin');
  const [userType, setUserType] = useState('admin'); // Track whether we're handling admin or sales rep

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setLoginInProgress(true);
      setVerificationError(null);
      
      // Use appropriate login function based on active tab
      const loginFunction = activeTab === 'admin' ? adminLogin : salesRepLogin;
      const result = await loginFunction({
        username: formData.username,
        password: formData.password
      });
      
      if (result && result.requiresTwoFactor) {
        // Set 2FA verification data and user type
        setTwoFactorData(result);
        setUserType(activeTab);
      } else if (result && result.success) {
        // Redirect to appropriate page
        if (activeTab === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/admin/orders');
        }
      }
    } catch (err) {
      console.error('Login error:', err);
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
      const verifyFunction = userType === 'admin' ? adminVerify2FA : salesRepVerify2FA;
      const result = await verifyFunction({
        email: twoFactorData.email,
        code: verificationCode
      });
      
      if (result && result.success) {
        // Redirect to appropriate page
        if (userType === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/admin/orders');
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
      const verifyFunction = userType === 'admin' ? adminVerifyAuthenticator : salesRepVerifyAuthenticator;
      const result = await verifyFunction({
        email: twoFactorData.email,
        token: verificationCode
      });
      
      if (result && result.success) {
        // Redirect to appropriate page
        if (userType === 'admin') {
          navigate('/admin/dashboard');
        } else {
          navigate('/admin/orders');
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

  // Get the current error based on active tab
  const currentError = activeTab === 'admin' ? adminError : salesRepError;
  const isLoading = activeTab === 'admin' ? adminLoading : salesRepLoading;

  return (
    <div className="admin-page min-h-screen bg-gray-50">
      {/* Hero Banner */}
      <div className="relative h-64 bg-black flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://ext.same-assets.com/1701767421/4224202088.png"
            alt="Admin Login Banner"
            className="w-full h-full object-cover opacity-30"
          />
        </div>
        <div className="relative z-10 text-center">
          <motion.h1
            className="text-4xl md:text-5xl font-bold text-white mb-4 font-serif uppercase"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Admin Login
          </motion.h1>
          <motion.div
            className="flex items-center justify-center text-white/80 font-serif"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link to="/" className="hover:text-[#c0a483] animated-link">Home</Link>
            <span className="mx-2">›</span>
            <span className="font-medium">Admin</span>
          </motion.div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <motion.div 
          className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-md border border-gray-200"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
        >
          {/* Tabs Navigation */}
          {!twoFactorData && (
            <div className="flex border-b border-gray-200 mb-6">
              <button
                className={`flex-1 py-3 font-serif uppercase text-sm font-medium transition-colors relative ${
                  activeTab === 'admin' ? 'text-[#c0a483]' : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('admin')}
              >
                Administrator Access
                {activeTab === 'admin' && (
                  <motion.div 
                    className="absolute bottom-0 left-0 h-0.5 w-full bg-[#c0a483]"
                    layoutId="tabIndicator"
                  />
                )}
              </button>
              <button
                className={`flex-1 py-3 font-serif uppercase text-sm font-medium transition-colors relative ${
                  activeTab === 'sales' ? 'text-[#c0a483]' : 'text-gray-500 hover:text-gray-700'
                }`}
                onClick={() => setActiveTab('sales')}
              >
                Sales Representative Access
                {activeTab === 'sales' && (
                  <motion.div 
                    className="absolute bottom-0 left-0 h-0.5 w-full bg-[#c0a483]"
                    layoutId="tabIndicator"
                  />
                )}
              </button>
            </div>
          )}
          
          {twoFactorData ? (
            <div>
              <h2 className="text-2xl font-bold text-dark mb-6 text-center font-serif uppercase">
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
                
                <div className="flex space-x-4">
                  <button
                    type="button"
                    onClick={resetTwoFactorVerification}
                    disabled={loginInProgress}
                    className="flex-1 border border-gray-300 text-gray-700 py-3 uppercase font-serif transition-all duration-300 hover:bg-gray-100 disabled:bg-gray-200 rounded-md"
                  >
                    Back
                  </button>
                  <motion.button 
                    type="submit"
                    disabled={loginInProgress || verificationCode.length !== 6}
                    className="flex-1 bg-black text-white py-3 uppercase font-serif transition-all duration-300 hover:bg-[#c0a483] disabled:bg-gray-400 rounded-md"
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
              {/* Tab Content */}
              <motion.div
                key={activeTab}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-dark mb-6 text-center font-serif uppercase">
                  {activeTab === 'admin' ? 'Administrator Access' : 'Sales Representative Access'}
                </h2>
                
                {/* Display error message if there is one */}
                {currentError && (
                  <motion.div 
                    className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <p className="font-serif">{currentError}</p>
                  </motion.div>
                )}
                
                {/* Login form - same for both tabs for now, can be customized later */}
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
                  
                  <div className="flex items-center justify-between mb-6">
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
                      <label htmlFor="rememberMe" className="ml-2 text-gray-700 font-serif">Remember me</label>
                    </div>
                    <Link to="/admin/forgot-password" className="text-[#c0a483] hover:text-black font-serif animated-link">
                      Forgot Password?
                    </Link>
                  </div>
                  
                  <motion.button 
                    type="submit"
                    disabled={loginInProgress || isLoading}
                    className="w-full bg-black text-white py-3 uppercase font-serif transition-all duration-300 hover:bg-[#c0a483] disabled:bg-gray-400 rounded-md hover:shadow-md hover:-translate-y-1 active:translate-y-0"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {loginInProgress ? 'LOGGING IN...' : 'LOGIN'}
                  </motion.button>
                </form>
              </motion.div>
            </>
          )}
          
          <div className="mt-6 text-center">
            <Link to="/" className="text-[#c0a483] hover:text-black font-serif animated-link">Return to Homepage</Link>
          </div>
          
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLoginPage; 