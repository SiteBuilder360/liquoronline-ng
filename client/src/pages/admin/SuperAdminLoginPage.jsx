import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { EnvelopeIcon, QrCodeIcon } from '@heroicons/react/24/outline';
import { loginSuperAdmin } from '../../utils/adminAuth';
import '../../styles/admin.css';

const SuperAdminLoginPage = () => {
  const navigate = useNavigate();
  const { verify2FA: adminVerify2FA, verifyAuthenticator: adminVerifyAuthenticator, isAuthenticated: isAdminAuthenticated, loading: adminLoading, error: adminError, admin } = useAdminAuth();
  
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

  useEffect(() => {
    document.title = 'Super Admin Login - Liquor Online';
    
    // Only check if admin is authenticated and loading is complete
    if (!adminLoading && isAdminAuthenticated && admin) {
      console.log('Authentication check - Admin is authenticated:', isAdminAuthenticated);
      console.log('Authentication check - Admin role:', admin.role);
      console.log('Authentication check - Full admin object:', admin);
      
      // If already logged in as superadmin, redirect to dashboard
      if (admin.role === 'superadmin') {
        console.log('Super admin role verified, redirecting to dashboard');
        navigate('/admin/dashboard');
      } else {
        // If logged in but not as superadmin, show error
        console.log('User is authenticated but not as superadmin - role:', admin.role);
        setLoginError('You are not authorized to access the Super Admin panel.');
      }
    }
  }, [isAdminAuthenticated, admin, adminLoading, navigate]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.username || !formData.password) {
      setLoginError('Please enter both username/email and password');
      return;
    }
    
    try {
      setLoginInProgress(true);
      setVerificationError(null);
      setLoginError(null);
      
      console.log('Super Admin login attempt with:', { username: formData.username, password: '*'.repeat(formData.password.length) });
      
      // Use the dedicated superadmin login function
      const adminResult = await loginSuperAdmin({
        username: formData.username,
        password: formData.password
      });
      
      console.log('Super Admin login result:', adminResult);
      
      if (adminResult && adminResult.requiresTwoFactor) {
        // Set 2FA verification data for admin
        console.log('2FA required for super admin login');
        setTwoFactorData(adminResult);
        return;
      } else if (adminResult && adminResult.success) {
        // Admin login successful, check if superadmin role
        console.log('Login successful for:', formData.username, 'Role:', adminResult.admin?.role);
        
        if (adminResult.admin && adminResult.admin.role === 'superadmin') {
          console.log('Navigating to superadmin dashboard');
          navigate('/admin/dashboard');
        } else {
          // Not a superadmin
          console.log('Login successful but not a superadmin - role:', adminResult.admin?.role);
          setLoginError('You do not have Super Admin privileges. Please use the regular admin login.');
        }
        return;
      } else if (adminResult && adminResult.error) {
        // Handle error from AdminAuthContext
        console.log('Super Admin login error:', adminResult.error);
        throw new Error(adminResult.error);
      } else {
        console.log('Super Admin login returned unexpected result:', adminResult);
        setLoginError('An unexpected error occurred. Please try again.');
      }
    } catch (err) {
      console.error('Super Admin login error details:', err);
      
      // Show specific error message if we have one
      if (err.message.includes('inactive')) {
        setLoginError('Your account is inactive. Please contact support for assistance.');
      } else if (err.message.includes('Invalid credentials')) {
        setLoginError('Invalid username or password. Please double-check your credentials and try again.');
      } else {
        setLoginError(`Error: ${err.message || 'Unknown error occurred'}`);
      }
    } finally {
      setLoginInProgress(false);
    }
  };

  const handleVerificationCodeChange = (e) => {
    setVerificationCode(e.target.value);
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
      
      console.log('Verifying authenticator code for email:', twoFactorData.email);
      const result = await adminVerifyAuthenticator({
        email: twoFactorData.email,
        token: verificationCode
      });
      
      console.log('Authenticator verification result:', result);
      
      if (result && result.success) {
        // Check the role directly from the API response
        if (result.admin && result.admin.role === 'superadmin') {
          console.log('Successfully verified as superadmin, navigating to dashboard');
          navigate('/admin/dashboard');
        } else {
          console.log('User is not a superadmin:', result.admin?.role);
          setLoginError('You do not have Super Admin privileges. Please use the regular admin login.');
          resetTwoFactorVerification();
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

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    
    if (!verificationCode || verificationCode.length !== 6) {
      setVerificationError('Please enter a valid 6-digit verification code');
      return;
    }
    
    try {
      setLoginInProgress(true);
      setVerificationError(null);
      
      console.log('Verifying 2FA code for email:', twoFactorData.email);
      const result = await adminVerify2FA({
        email: twoFactorData.email,
        code: verificationCode
      });
      
      console.log('2FA verification result:', result);
      
      if (result && result.success) {
        // Check the role directly from the API response
        if (result.admin && result.admin.role === 'superadmin') {
          console.log('Successfully verified as superadmin, navigating to dashboard');
          navigate('/admin/dashboard');
        } else {
          console.log('User is not a superadmin:', result.admin?.role);
          setLoginError('You do not have Super Admin privileges. Please use the regular admin login.');
          resetTwoFactorVerification();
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
            alt="Super Admin Login Banner"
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
            Super Admin Login
          </motion.h1>
          <motion.div
            className="flex items-center justify-center text-white/80 font-serif"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            <Link to="/" className="hover:text-[#c0a483] animated-link">Home</Link>
            <span className="mx-2">›</span>
            <Link to="/admin" className="hover:text-[#c0a483] animated-link">Admin</Link>
            <span className="mx-2">›</span>
            <span className="font-medium">Super Admin</span>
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
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-2xl font-bold text-dark mb-6 text-center font-serif uppercase">
                  Super Administrator Access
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
                    disabled={loginInProgress || adminLoading}
                    className="w-full bg-black text-white py-3 uppercase font-serif transition-all duration-300 hover:bg-[#c0a483] disabled:bg-gray-400 rounded-md hover:shadow-md hover:-translate-y-1 active:translate-y-0"
                    whileHover={{ scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {loginInProgress ? 'LOGGING IN...' : 'LOGIN'}
                  </motion.button>
                </form>
              </motion.div>

              <div className="mt-6">
                <p className="text-center text-gray-600 font-serif text-sm">
                  This login portal is for Super Administrators only.
                  <br />Regular admins and sales reps, please use the <Link to="/admin" className="text-[#c0a483] hover:text-black animated-link">standard login</Link>.
                </p>
              </div>
            </>
          )}
          
          <div className="mt-6 text-center">
            <Link to="/admin" className="text-[#c0a483] hover:text-black font-serif animated-link mr-4">Back to Admin Login</Link>
            <Link to="/" className="text-[#c0a483] hover:text-black font-serif animated-link">Return to Homepage</Link>
          </div>
          
        </motion.div>
      </div>
    </div>
  );
};

export default SuperAdminLoginPage; 