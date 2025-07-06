import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { UserIcon, ShieldCheckIcon, ExclamationCircleIcon, CheckCircleIcon, XCircleIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import AnimatedSection from '../components/home/AnimatedSection';
import { useUserAuth } from '../contexts/UserAuthContext';
import { GoogleLogin } from '@react-oauth/google';
import EmailOnlyLogin from '../components/auth/EmailOnlyLogin';
import Turnstile from '../components/common/Turnstile';
import SEOHead from '../components/common/SEOHead';

// Import banner image
import bannerImg from '../assets/images/Slide1.jpg';

const MyAccountPage = () => {
  const navigate = useNavigate();
  const { login, register, loginWithGoogle, isAuthenticated, loading, error, validationErrors, clearErrors, isInitialized, setUser } = useUserAuth();
  
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  
  const [registerForm, setRegisterForm] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTerms: false
  });
  
  const [registerError, setRegisterError] = useState(null);
  const [loginError, setLoginError] = useState(null);
  
  // Form validation states
  const [formErrors, setFormErrors] = useState({
    login: {},
    register: {}
  });
  
  // Track if fields have been touched for validation
  const [touched, setTouched] = useState({
    login: {},
    register: {}
  });
  
  // Password strength state
  const [passwordStrength, setPasswordStrength] = useState({
    score: 0,
    label: 'Weak',
    color: 'bg-red-500'
  });
  
  // Login Turnstile state
  const [showLoginTurnstile, setShowLoginTurnstile] = useState(true);
  const [loginTurnstileToken, setLoginTurnstileToken] = useState('');
  const [loginTurnstileError, setLoginTurnstileError] = useState('');

  // Register Turnstile state  
  const [showRegisterTurnstile, setShowRegisterTurnstile] = useState(true);
  const [registerTurnstileToken, setRegisterTurnstileToken] = useState('');
  const [registerTurnstileError, setRegisterTurnstileError] = useState('');
  
  // Refs to track previous values and prevent unnecessary re-renders
  const prevErrorRef = useRef(null);
  const prevValidationErrorsRef = useRef({});
  
  useEffect(() => {
    document.title = 'My Account - Liquor Online';
    
    // Redirect to home if already authenticated
    // We now handle registration confirmation directly in handleRegisterSubmit
    if (isAuthenticated && isInitialized) {
      console.log('User authenticated, redirecting to home');
      navigate('/');
    }
    
    // Clear authentication errors when component unmounts
    return () => {
      if (clearErrors) {
        clearErrors();
      }
    };
  }, [isAuthenticated, isInitialized, navigate, clearErrors]);
  
  // Replace complex error useEffect with a simpler one
  useEffect(() => {
    // Only handle context errors when the component is visible
    if (error) {
      // Simple determination if this is a login or register error
      const isLoginError = loginForm.username.length > 0 || loginForm.password.length > 0;
      
      if (isLoginError) {
        setLoginError(error);
      } else {
        setRegisterError(error);
      }
    }
  }, [error, loginForm.username, loginForm.password]);
  
  // Handle form field validation errors separately
  useEffect(() => {
    // Only process if we have validation errors
    if (Object.keys(validationErrors).length === 0) return;
    
    // Process validation errors for login
    const loginErrors = {};
    const registerErrors = {};
    
    // Sort validation errors into appropriate forms
    Object.entries(validationErrors).forEach(([field, message]) => {
      // Simple login vs register field detection
      if (field === 'username' || field === 'password') {
        if (loginForm.username || loginForm.password) {
          loginErrors[field] = message;
        } else {
          registerErrors[field] = message;
        }
      }
      
      // Register-specific fields
      if (field === 'email' || field === 'confirmPassword' || field === 'acceptTerms') {
        registerErrors[field] = message;
      }
    });
    
    // Update form errors if needed
    if (Object.keys(loginErrors).length > 0) {
      setFormErrors(prev => ({
        ...prev,
        login: { ...loginErrors }
      }));
      
      // Mark fields as touched to display errors
      setTouched(prev => ({
        ...prev,
        login: {
          ...prev.login,
          ...Object.keys(loginErrors).reduce((acc, key) => {
            acc[key] = true;
            return acc;
          }, {})
        }
      }));
    }
    
    if (Object.keys(registerErrors).length > 0) {
      setFormErrors(prev => ({
        ...prev,
        register: { ...registerErrors }
      }));
      
      // Mark fields as touched to display errors
      setTouched(prev => ({
        ...prev,
        register: {
          ...prev.register,
          ...Object.keys(registerErrors).reduce((acc, key) => {
            acc[key] = true;
            return acc;
          }, {})
        }
      }));
    }
  }, [validationErrors, loginForm.username, loginForm.password]);
  
  // Validate login form
  const validateLoginForm = () => {
    const errors = {};
    
    if (!loginForm.username.trim()) {
      errors.username = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(loginForm.username)) {
      errors.username = 'Please enter a valid email address';
    }
    
    if (!loginForm.password) {
      errors.password = 'Password is required';
    }
    
    setFormErrors(prev => ({ ...prev, login: errors }));
    return Object.keys(errors).length === 0;
  };
  
  // Validate register form
  const validateRegisterForm = () => {
    const errors = {};
    
    // Full Name validation
    if (!registerForm.username.trim()) {
      errors.username = 'Full name is required';
    } else if (registerForm.username.length < 3) {
      errors.username = 'Full name must be at least 3 characters';
    } else if (registerForm.username.length > 50) {
      errors.username = 'Full name cannot exceed 50 characters';
    }
    
    // Email validation
    if (!registerForm.email.trim()) {
      errors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(registerForm.email)) {
      errors.email = 'Please enter a valid email address';
    }
    
    // Password validation
    if (!registerForm.password) {
      errors.password = 'Password is required';
    } else if (registerForm.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    } else if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(registerForm.password)) {
      errors.password = 'Password must contain at least one uppercase letter, one lowercase letter, and one number';
    }
    
    // Confirm password validation
    if (registerForm.password !== registerForm.confirmPassword) {
      errors.confirmPassword = 'Passwords do not match';
    }
    
    // Terms validation
    if (!registerForm.acceptTerms) {
      errors.acceptTerms = 'You must accept the terms and conditions';
    }
    
    setFormErrors(prev => ({ ...prev, register: errors }));
    return Object.keys(errors).length === 0;
  };
  
  // Calculate password strength
  const calculatePasswordStrength = (password) => {
    if (!password) {
      return { score: 0, label: 'Weak', color: 'bg-red-500' };
    }
    
    let score = 0;
    
    // Length check
    if (password.length >= 8) score += 1;
    if (password.length >= 12) score += 1;
    
    // Character variety checks
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    
    // Determine strength level
    let label, color;
    if (score <= 2) {
      label = 'Weak';
      color = 'bg-red-500';
    } else if (score <= 4) {
      label = 'Medium';
      color = 'bg-yellow-500';
    } else {
      label = 'Strong';
      color = 'bg-green-500';
    }
    
    return { score, label, color };
  };
  
  // Handle field blur for validation
  const handleBlur = (formType, field) => {
    setTouched(prev => ({
      ...prev,
      [formType]: {
        ...prev[formType],
        [field]: true
      }
    }));
    
    if (formType === 'login') {
      validateLoginForm();
    } else {
      validateRegisterForm();
    }
  };
  
  // Handle login form change
  const handleLoginChange = (e) => {
    const { name, value, type, checked } = e.target;
    setLoginForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear specific error when field is changed
    setFormErrors(prev => ({
      ...prev,
      login: {
        ...prev.login,
        [name]: ''
      }
    }));
  };
  
  // Handle register form change with password strength calculation
  const handleRegisterChange = (e) => {
    const { name, value, type, checked } = e.target;
    setRegisterForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Calculate password strength when password field changes
    if (name === 'password') {
      setPasswordStrength(calculatePasswordStrength(value));
    }
    
    // Clear specific error when field is changed
    setFormErrors(prev => ({
      ...prev,
      register: {
        ...prev.register,
        [name]: ''
      }
    }));
  };
  
  // Handle login form submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous errors
    setLoginError(null);
    setLoginTurnstileError('');
    
    // Reset form errors
    setFormErrors(prev => ({
      ...prev,
      login: {}
    }));
    
    // Mark all fields as touched for validation
    setTouched(prev => ({
      ...prev,
      login: {
        username: true,
        password: true
      }
    }));

    // Validate form before submission
    const isValid = validateLoginForm();
    if (!isValid) {
      console.log('Login form validation failed');
      return;
    }

    // Validate Turnstile
    if (!loginTurnstileToken.trim()) {
      setLoginTurnstileError('Please complete the security verification');
      return;
    }

    try {
      const success = await login({
        username: loginForm.username,
        password: loginForm.password,
        'cf-turnstile-response': loginTurnstileToken
      });
      
      if (success) {
        console.log('Login successful');
        // Navigation will happen via useEffect that checks isAuthenticated
      } else {
        console.log('Login failed');
        // Error handling will happen via the error useEffect
      }
    } catch (err) {
      console.error('Login error:', err);
      if (err.message && err.message.includes('verification')) {
        setLoginTurnstileError(err.message);
        // Reset Turnstile on error
        setLoginTurnstileToken('');
      } else {
        setLoginError(err.message || 'Login failed');
      }
    }
  };
  
  // Handle register form submit
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    
    // Clear previous errors
    setRegisterError(null);
    setRegisterTurnstileError('');
    
    // Reset form errors
    setFormErrors(prev => ({
      ...prev,
      register: {}
    }));
    
    // Mark terms as touched
    setTouched(prev => ({
      ...prev,
      register: {
        ...prev.register,
        acceptTerms: true
      }
    }));
    
    // Validate form before submission
    const isValid = validateRegisterForm();
    if (!isValid) {
      console.log('Register form validation failed');
      return;
    }
    
    // Validate Turnstile
    if (!registerTurnstileToken.trim()) {
      setRegisterTurnstileError('Please complete the security verification');
      return;
    }

    try {
      console.log('Attempting registration with:', {
        username: registerForm.username,
        email: registerForm.email
      });
      
      const success = await register({
        username: registerForm.username,
        email: registerForm.email,
        password: registerForm.password,
        'cf-turnstile-response': registerTurnstileToken
      });
      
      if (success) {
        console.log('Registration successful, setting timestamp and navigating');
        
        // Set timestamp to indicate this is a fresh registration
        const timestamp = Date.now().toString();
        
        // First remove any existing timestamps to avoid conflicts
        sessionStorage.removeItem('registrationTimestamp');
        localStorage.removeItem('lastRegistrationTimestamp');
        
        // Set fresh timestamps
        sessionStorage.setItem('registrationTimestamp', timestamp);
        localStorage.setItem('lastRegistrationTimestamp', timestamp);
        
        console.log('Set registration timestamps:', {
          sessionStorage: sessionStorage.getItem('registrationTimestamp'),
          localStorage: localStorage.getItem('lastRegistrationTimestamp')
        });
        
        // Navigate directly to the confirmation page 
        // Use a slight delay to ensure storage is set
        setTimeout(() => {
          navigate('/register-confirmation');
        }, 100);
      } else {
        console.log('Registration failed');
        // Error handling will happen via the error useEffect
      }
    } catch (err) {
      console.error('Registration error:', err);
      if (err.message && err.message.includes('verification')) {
        setRegisterTurnstileError(err.message);
        // Reset Turnstile on error
        setRegisterTurnstileToken('');
      } else {
        setRegisterError(err.message || 'Registration failed');
      }
    }
  };
  
  // Handle Google login success
  const handleGoogleLoginSuccess = async (credentialResponse) => {
    try {
      // Clear previous errors
      setLoginError(null);
      
      const success = await loginWithGoogle(credentialResponse);
      
      if (success) {
        console.log('Google login successful');
        // Navigation will happen via useEffect that checks isAuthenticated
      } else {
        console.log('Google login failed');
        // Error handling will happen via the error useEffect
      }
    } catch (err) {
      console.error('Google login error:', err);
      setLoginError(err.message || 'Google login failed');
    }
  };

  // Handle Google login error
  const handleGoogleLoginError = () => {
    console.error('Google login error callback triggered');
    setLoginError('Google sign-in failed. Please try again or use email login.');
  };

  return (
    <div>
      <SEOHead
        title="My Account - Login & Register | Liquor Online"
        description="Login to your account or create a new account for faster checkout, order tracking, and exclusive offers at Liquor Online."
        keywords="login, register, account, sign in, create account"
        url="https://demo.liquoronline.ca/my-account"
        type="website"
        noindex={true}
      />
      {/* Hero Banner */}
      <div className="relative bg-black flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={bannerImg}
            alt="My account page banner image"
            className="w-full h-full object-cover opacity-50"
          />
        </div>
        <div className="relative z-10 text-center py-16">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
            My Account
          </h1>
          <div className="flex items-center justify-center text-white/80">
            <Link to="/" className="hover:text-white">Home</Link>
            <span className="mx-2">›</span>
            <span className="font-medium">My Account</span>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Login Form */}
          <div className="bg-white p-6 border border-gray-200">
            <div className="flex items-center justify-center mb-6">
              <UserIcon className="h-6 w-6 mr-2" />
              <h2 className="text-xl font-medium">Login</h2>
            </div>
            <div className="border-b border-gray-200 mb-6"></div>
            
            {loginError && (
              <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 font-medium">
                <p className="flex items-start">
                  <ExclamationCircleIcon className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{loginError}</span>
                </p>
              </div>
            )}
            
            <form onSubmit={handleLoginSubmit}>
              <div className="mb-4">
                <label className="block text-gray-600 mb-2">
                  Email address <span className="text-red-500">*</span>
                </label>
                <input 
                  type="email" 
                  name="username"
                  value={loginForm.username}
                  onChange={handleLoginChange}
                  onBlur={() => handleBlur('login', 'username')}
                  className={`w-full p-3 border ${formErrors.login.username && touched.login.username ? 'border-red-500' : 'border-gray-300'} focus:border-[#c0a483] focus:outline-none`}
                  required
                  autoComplete="email"
                />
                {formErrors.login.username && touched.login.username && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.login.username}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-600 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <input 
                  type="password"
                  name="password"
                  value={loginForm.password}
                  onChange={handleLoginChange}
                  onBlur={() => handleBlur('login', 'password')}
                  className={`w-full p-3 border ${formErrors.login.password && touched.login.password ? 'border-red-500' : 'border-gray-300'} focus:border-[#c0a483] focus:outline-none`}
                  required
                  autoComplete="current-password"
                />
                {formErrors.login.password && touched.login.password && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.login.password}</p>
                )}
              </div>
              
              <div className="flex justify-between items-center mb-4">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="rememberMe"
                    checked={loginForm.rememberMe}
                    onChange={handleLoginChange}
                    className="w-4 h-4 text-[#c0a483]" 
                  />
                  <span className="text-gray-600">Remember me</span>
                </label>
                
                {/* <Link to="/forgot-password" className="text-[#c0a483] hover:underline text-sm">
                  Lost your password?
                </Link> */}
              </div>
              
              {/* Turnstile Component */}
              <Turnstile
                show={showLoginTurnstile}
                onCaptchaChange={setLoginTurnstileToken}
                error={loginTurnstileError}
              />
              
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-black hover:bg-gray-800 text-white py-3 uppercase font-medium transition-colors disabled:bg-gray-400"
              >
                {loading ? 'LOGGING IN...' : 'LOGIN'}
              </button>
            </form>
            
            <EmailOnlyLogin />
            
            {/* OR divider - Temporarily hidden along with Google login
            <div className="my-6 relative flex items-center justify-center">
              <div className="border-t border-gray-300 absolute w-full"></div>
              <span className="bg-white px-4 relative text-gray-500 text-sm">OR</span>
            </div>
            */}
            
            {/* Google Login - Temporarily disabled as per client request
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={handleGoogleLoginSuccess}
                onError={handleGoogleLoginError}
                useOneTap
                theme="outline"
                shape="rectangular"
                text="signin_with"
                width="280"
              />
            </div>
            */}
          </div>
          
          {/* Register Form */}
          <div className="bg-white p-6 border border-gray-200">
            <div className="flex items-center justify-center mb-6">
              <UserIcon className="h-6 w-6 mr-2" />
              <h2 className="text-xl font-medium">Register</h2>
            </div>
            <div className="border-b border-gray-200 mb-6"></div>
            
            {registerError && (
              <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 font-medium">
                <p className="flex items-start">
                  <ExclamationCircleIcon className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                  <span>{registerError}</span>
                </p>
              </div>
            )}
            
            <form onSubmit={handleRegisterSubmit}>
              <div className="mb-4">
                <label className="block text-gray-600 mb-2">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input 
                  type="text"
                  name="username"
                  value={registerForm.username}
                  onChange={handleRegisterChange}
                  onBlur={() => handleBlur('register', 'username')}
                  className={`w-full p-3 border ${formErrors.register.username && touched.register.username ? 'border-red-500' : 'border-gray-300'} focus:border-[#c0a483] focus:outline-none`}
                  required
                  autoComplete="name"
                />
                {formErrors.register.username && touched.register.username && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.register.username}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-600 mb-2">
                  Email address <span className="text-red-500">*</span>
                </label>
                <input 
                  type="email"
                  name="email"
                  value={registerForm.email}
                  onChange={handleRegisterChange}
                  onBlur={() => handleBlur('register', 'email')}
                  className={`w-full p-3 border ${formErrors.register.email && touched.register.email ? 'border-red-500' : 'border-gray-300'} focus:border-[#c0a483] focus:outline-none`}
                  required
                  autoComplete="email"
                />
                {formErrors.register.email && touched.register.email && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.register.email}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-600 mb-2">
                  Password <span className="text-red-500">*</span>
                </label>
                <input 
                  type="password"
                  name="password"
                  value={registerForm.password}
                  onChange={handleRegisterChange}
                  onBlur={() => handleBlur('register', 'password')}
                  className={`w-full p-3 border ${formErrors.register.password && touched.register.password ? 'border-red-500' : 'border-gray-300'} focus:border-[#c0a483] focus:outline-none`}
                  required
                  autoComplete="new-password"
                />
                {registerForm.password && (
                  <div className="mt-2">
                    <div className="flex items-center mb-1">
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div className={`h-2.5 rounded-full ${passwordStrength.color}`} style={{ width: `${(passwordStrength.score / 6) * 100}%` }}></div>
                      </div>
                      <span className="ml-2 text-sm font-medium text-gray-600">{passwordStrength.label}</span>
                    </div>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <div className={`text-xs px-2 py-1 rounded ${registerForm.password.length >= 8 ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        8+ characters
                      </div>
                      <div className={`text-xs px-2 py-1 rounded ${/[A-Z]/.test(registerForm.password) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        Uppercase
                      </div>
                      <div className={`text-xs px-2 py-1 rounded ${/[a-z]/.test(registerForm.password) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        Lowercase
                      </div>
                      <div className={`text-xs px-2 py-1 rounded ${/[0-9]/.test(registerForm.password) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        Number
                      </div>
                      <div className={`text-xs px-2 py-1 rounded ${/[^A-Za-z0-9]/.test(registerForm.password) ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-600'}`}>
                        Special character
                      </div>
                    </div>
                  </div>
                )}
                {formErrors.register.password && touched.register.password && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.register.password}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label className="block text-gray-600 mb-2">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <input 
                  type="password"
                  name="confirmPassword"
                  value={registerForm.confirmPassword}
                  onChange={handleRegisterChange}
                  onBlur={() => handleBlur('register', 'confirmPassword')}
                  className={`w-full p-3 border ${formErrors.register.confirmPassword && touched.register.confirmPassword ? 'border-red-500' : 'border-gray-300'} focus:border-[#c0a483] focus:outline-none`}
                  required
                  autoComplete="new-password"
                />
                {formErrors.register.confirmPassword && touched.register.confirmPassword && (
                  <p className="text-red-500 text-sm mt-1">{formErrors.register.confirmPassword}</p>
                )}
              </div>
              
              <div className="mb-6">
                <label className="flex items-start cursor-pointer">
                  <input 
                    type="checkbox" 
                    name="acceptTerms"
                    checked={registerForm.acceptTerms}
                    onChange={handleRegisterChange}
                    onBlur={() => handleBlur('register', 'acceptTerms')}
                    className={`mt-1 w-4 h-4 ${
                      formErrors.register.acceptTerms && touched.register.acceptTerms 
                        ? 'border-2 border-red-500 ring-2 ring-red-300' 
                        : 'border-gray-300'
                    }`}
                    required
                  />
                  <span className="ml-2 text-gray-600">
                    I agree to the <Link to="/terms-and-conditions" className="text-[#c0a483] hover:underline">Terms and Conditions</Link> and <Link to="/privacy-policy" className="text-[#c0a483] hover:underline">Privacy Policy</Link>
                    <span className="text-red-500 ml-1">*</span>
                  </span>
                </label>
                {formErrors.register.acceptTerms && touched.register.acceptTerms && (
                  <p className="text-red-500 text-sm mt-1 font-medium">{formErrors.register.acceptTerms}</p>
                )}
              </div>
              
              {/* Turnstile Component */}
              <Turnstile
                show={showRegisterTurnstile}
                onCaptchaChange={setRegisterTurnstileToken}
                error={registerTurnstileError}
              />
              
              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-[#c0a483] text-white py-3 px-4 hover:bg-[#a38b6c] transition-colors"
              >
                {loading ? 'Creating account...' : 'Register'}
              </button>
            </form>
            
            <div className="mt-6 text-center">
              {/* Sign up with text - Temporarily hidden along with Google signup
              <p className="text-gray-500 mb-4">Or sign up with</p>
              */}
              {/* Google Sign Up - Temporarily disabled as per client request
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={handleGoogleLoginSuccess}
                  onError={handleGoogleLoginError}
                  useOneTap
                  theme="outline"
                  shape="rectangular"
                  text="signup_with"
                  width="280"
                />
              </div>
              */}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyAccountPage; 