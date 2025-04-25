import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useUserAuth } from '../../contexts/UserAuthContext';
import { EnvelopeIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import '../../styles/admin.css';

const AdminLoginPage = () => {
  const navigate = useNavigate();
  const { login, verify2FA, verifyAuthenticator, isAuthenticated, loading, error } = useAdminAuth();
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

  useEffect(() => {
    document.title = 'Admin Login - Liquor Online';
    
    // Redirect to dashboard if already authenticated as admin
    if (isAuthenticated) {
      navigate('/admin/dashboard');
    }
    
    // Redirect to home if authenticated as a regular user
    if (isUserAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, isUserAuthenticated, navigate]);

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
      
      const result = await login({
        username: formData.username,
        password: formData.password
      });
      
      if (result && result.requiresTwoFactor) {
        // Set 2FA verification data
        setTwoFactorData(result);
      } else if (result && result.success) {
        navigate('/admin/dashboard');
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
      
      let result;
      
      // Use appropriate verification method based on 2FA type
      // This ensures we use the correct verification endpoint based on what method the user has set up
      if (twoFactorData && twoFactorData.twoFactorMethod === 'authenticator') {
        console.log('Using authenticator verification method');
        // For authenticator app verification
        result = await verifyAuthenticator({
          email: twoFactorData.email,
          token: verificationCode
        });
      } else {
        console.log('Using email verification method');
        // For email verification (default)
        result = await verify2FA({
          email: twoFactorData.email,
          code: verificationCode
        });
      }
      
      if (result && result.success) {
        // Explicitly redirect to dashboard
        console.log('2FA verification successful, redirecting to dashboard');
        navigate('/admin/dashboard');
      } else if (result && !result.success) {
        // Handle unsuccessful verification with a message from the server
        setVerificationError(result.msg || 'Verification failed. Please try again.');
      }
    } catch (err) {
      console.error('Verification error:', err);
      
      // Provide more descriptive errors based on the method
      if (twoFactorData && twoFactorData.twoFactorMethod === 'authenticator') {
        setVerificationError(err.message || 'Invalid authenticator code. Please check your authenticator app for the current code.');
      } else {
        setVerificationError(err.message || 'Invalid verification code. Please check your email for the correct code.');
      }
    } finally {
      setLoginInProgress(false);
    }
  };

  const resetTwoFactorVerification = () => {
    setTwoFactorData(null);
    setVerificationCode('');
    setVerificationError(null);
  };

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
          <h2 className="text-2xl font-bold text-dark mb-6 text-center font-serif uppercase">
            {twoFactorData ? 'Two-Factor Authentication' : 'Administrator Access'}
          </h2>
          
          {/* Display error message if there is one */}
          {error && !twoFactorData && (
            <motion.div 
              className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}
            >
              <p className="font-serif">{error}</p>
            </motion.div>
          )}
          
          {/* Display verification error if there is one */}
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
          
          {twoFactorData ? (
            // 2FA verification form
            <form onSubmit={handleVerifyCode}>
              <div className="mb-6 text-center">
                <div className="flex items-center justify-center mb-4">
                  {twoFactorData.twoFactorMethod === 'authenticator' ? (
                    <QrCodeIcon className="h-12 w-12 text-[#c0a483] mx-auto" />
                  ) : (
                    <EnvelopeIcon className="h-12 w-12 text-[#c0a483] mx-auto" />
                  )}
                </div>
                
                <h3 className="text-lg font-serif mb-2">
                  {twoFactorData.twoFactorMethod === 'authenticator' 
                    ? 'Authenticator App Verification' 
                    : 'Email Verification'
                  }
                </h3>
                
                {twoFactorData.twoFactorMethod === 'authenticator' ? (
                  <div>
                    <p className="text-gray-700 mb-4 font-serif">
                      Enter the 6-digit code from your authenticator app.
                    </p>
                    <p className="text-gray-600 text-sm mb-4 font-serif">
                      Open your authenticator app to view your verification code.
                    </p>
                  </div>
                ) : (
                  <div>
                    <p className="text-gray-700 mb-4 font-serif">
                      A verification code has been sent to {twoFactorData.emailMasked}.
                    </p>
                    <p className="text-gray-600 text-sm mb-4 font-serif">
                      Enter the 6-digit code to complete your login.
                    </p>
                  </div>
                )}
              </div>
              
              <div className="mb-6">
                <label htmlFor="verificationCode" className="block text-gray-700 mb-2 font-serif">
                  {twoFactorData.twoFactorMethod === 'authenticator' 
                    ? 'Authenticator Code'
                    : 'Email Verification Code'
                  }
                </label>
                <input 
                  type="text" 
                  id="verificationCode" 
                  value={verificationCode}
                  onChange={handleVerificationCodeChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:border-[#c0a483] focus:ring-2 focus:ring-[#c0a483]/20 transition-all duration-300 text-center font-mono text-lg tracking-widest"
                  placeholder="000000"
                  maxLength={6}
                  disabled={loginInProgress}
                  required
                />
              </div>
              
              <div className="flex space-x-4">
                <motion.button 
                  type="button"
                  onClick={resetTwoFactorVerification}
                  disabled={loginInProgress}
                  className="w-1/3 bg-gray-200 text-gray-800 py-3 uppercase font-serif transition-all duration-300 hover:bg-gray-300 disabled:bg-gray-400 rounded-md"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  Back
                </motion.button>
                
                <motion.button 
                  type="submit"
                  disabled={loginInProgress || !verificationCode}
                  className="w-2/3 bg-black text-white py-3 uppercase font-serif transition-all duration-300 hover:bg-[#c0a483] disabled:bg-gray-400 rounded-md hover:shadow-md hover:-translate-y-1 active:translate-y-0"
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                >
                  {loginInProgress ? 'VERIFYING...' : 'VERIFY'}
                </motion.button>
              </div>
            </form>
          ) : (
            // Regular login form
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
                disabled={loginInProgress || loading}
                className="w-full bg-black text-white py-3 uppercase font-serif transition-all duration-300 hover:bg-[#c0a483] disabled:bg-gray-400 rounded-md hover:shadow-md hover:-translate-y-1 active:translate-y-0"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.98 }}
              >
                {loginInProgress ? 'LOGGING IN...' : 'LOGIN'}
              </motion.button>
            </form>
          )}
          
          <div className="mt-6 text-center">
            <Link to="/" className="text-[#c0a483] hover:text-black font-serif animated-link">Return to Homepage</Link>
          </div>
          
          {/* Default credentials info for demo purposes */}
          {!twoFactorData && (
            <motion.div 
              className="mt-8 pt-6 border-t border-gray-200"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
            >
              <div className="text-sm text-gray-600 font-serif bg-gray-50 p-4 rounded-md">
                <p className="font-medium mb-2">Default Admin Credentials:</p>
                <p>Username: admin</p>
                <p>Email: admin@example.com</p>
                <p>Password: admin</p>
              </div>
            </motion.div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default AdminLoginPage; 