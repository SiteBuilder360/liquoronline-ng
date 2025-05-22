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
  const [loginError, setLoginError] = useState(null);
  const [userType, setUserType] = useState('admin'); // Default to admin tab
  const [activeTab, setActiveTab] = useState('admin'); // Track the active tab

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
    
    try {
      setLoginInProgress(true);
      setVerificationError(null);
      setLoginError(null);
      
      console.log(`Login attempt as ${activeTab} with:`, { username: formData.username, password: '*'.repeat(formData.password.length) });
      
      // Based on active tab, try the appropriate login
      if (activeTab === 'admin') {
        // Admin login
        try {
          console.log('Trying admin login with:', formData.username);
          const adminResult = await adminLogin({
            username: formData.username,
            password: formData.password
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
            password: formData.password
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
      }
    } catch (err) {
      console.error('General login error:', err);
      setLoginError(`Login error: ${err.message || 'Unknown error occurred'}`);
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
                {/* Login tabs */}
                <div className="flex border-b border-gray-200 mb-8">
                  <button
                    onClick={() => handleTabChange('admin')}
                    className={`flex-1 py-3 font-serif uppercase text-center transition-colors duration-300 ${
                      activeTab === 'admin'
                        ? 'text-[#c0a483] border-b-2 border-[#c0a483] font-medium'
                        : 'text-gray-500 hover:text-[#c0a483]'
                    }`}
                  >
                    Administrator
                  </button>
                  <button
                    onClick={() => handleTabChange('sales')}
                    className={`flex-1 py-3 font-serif uppercase text-center transition-colors duration-300 ${
                      activeTab === 'sales'
                        ? 'text-[#c0a483] border-b-2 border-[#c0a483] font-medium'
                        : 'text-gray-500 hover:text-[#c0a483]'
                    }`}
                  >
                    Sales Representative
                  </button>
                </div>
                
                <h2 className="text-2xl font-bold text-dark mb-6 text-center font-serif uppercase">
                  {activeTab === 'admin' ? 'Administrator Access' : 'Sales Rep Access'}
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
                    disabled={loginInProgress || (activeTab === 'admin' ? adminLoading : salesRepLoading)}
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
                  {activeTab === 'admin'
                    ? 'Login with your administrator credentials to access the admin panel.'
                    : 'Login with your sales representative credentials to access the sales portal.'}
                </p>
              </div>
              
              <div className="mt-4 text-center">
                <Link to="/super-admin" className="text-[#c0a483] hover:text-black font-serif animated-link">
                  Super Admin Login
                </Link>
              </div>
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