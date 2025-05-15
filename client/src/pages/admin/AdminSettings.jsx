import { useState, useEffect } from 'react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { Link } from 'react-router-dom';
import { Cog6ToothIcon, UserIcon, EnvelopeIcon, KeyIcon, ShieldCheckIcon, FingerPrintIcon, QrCodeIcon, UsersIcon } from '@heroicons/react/24/outline';
import { enableTwoFactor, verifyTwoFactorSetup, disableTwoFactor, setupAuthenticator, verifyAuthenticatorSetup } from '../../utils/adminAuth';
import '../../styles/admin.css';

const AdminSettings = () => {
  const { admin, loading, refreshAdmin } = useAdminAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 2FA specific states
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [twoFactorSetupMode, setTwoFactorSetupMode] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [twoFactorEmail, setTwoFactorEmail] = useState('');
  const [disablePassword, setDisablePassword] = useState('');
  const [twoFactorMessage, setTwoFactorMessage] = useState({ type: '', text: '' });
  
  // Authenticator app specific states
  const [authMethod, setAuthMethod] = useState('email'); // 'email' or 'authenticator'
  const [authenticatorSetupMode, setAuthenticatorSetupMode] = useState(false);
  const [authenticatorCode, setAuthenticatorCode] = useState('');
  const [authenticatorData, setAuthenticatorData] = useState(null); // Will store QR code and secret

  // Update form data when admin data is loaded
  useEffect(() => {
    if (admin) {
      setFormData(prev => ({
        ...prev,
        username: admin.username || '',
        email: admin.email || ''
      }));
      
      // Check if 2FA is enabled from server - this data would need to be included in the admin data
      checkTwoFactorStatus();
    }
  }, [admin]);
  
  // Check 2FA status from server
  const checkTwoFactorStatus = async () => {
    try {
      const response = await fetch(import.meta.env.VITE_API_BASE_URL + '/api/admin/me', {
        method: 'GET',
        credentials: 'include',
      });
      
      const data = await response.json();
      
      if (response.ok && data.admin) {
        if (data.admin.twoFactorEnabled) {
          setTwoFactorEnabled(data.admin.twoFactorEnabled);
          
          // Set the authentication method if available
          if (data.admin.twoFactorMethod) {
            setAuthMethod(data.admin.twoFactorMethod);
          }
        }
      }
    } catch (error) {
      console.error('Error checking 2FA status:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      // Validate passwords if changing password
      if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
        throw new Error('New passwords do not match');
      }

      const response = await fetch(import.meta.env.VITE_API_BASE_URL + '/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update settings');
      }

      // Refresh admin data
      await refreshAdmin();
      
      setMessage({ type: 'success', text: 'Settings updated successfully' });
      // Clear password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Enable 2FA
  const handleEnableTwoFactor = async () => {
    try {
      setTwoFactorMessage({ type: '', text: '' });
      setIsSubmitting(true);
      
      const result = await enableTwoFactor();
      
      // Store the email for later verification
      setTwoFactorEmail(result.email || admin.email);
      setTwoFactorSetupMode(true);
      setTwoFactorMessage({ type: 'info', text: 'Verification code sent to your email.' });
      
    } catch (error) {
      setTwoFactorMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Verify 2FA setup
  const handleVerifyTwoFactor = async (e) => {
    e.preventDefault();
    try {
      setTwoFactorMessage({ type: '', text: '' });
      setIsSubmitting(true);
      
      if (!verificationCode || verificationCode.length !== 6) {
        throw new Error('Please enter a valid 6-digit verification code');
      }
      
      // Use the stored email from the enable step
      if (!twoFactorEmail) {
        console.error('No email available for verification');
        throw new Error('Email information is missing. Please try enabling 2FA again.');
      }
      
      console.log(`Verifying 2FA setup with code: ${verificationCode}, email: ${twoFactorEmail}`);
      
      try {
        // Pass the verification code and the stored email
        const result = await verifyTwoFactorSetup(verificationCode, twoFactorEmail);
        
        setTwoFactorEnabled(true);
        setTwoFactorSetupMode(false);
        setVerificationCode('');
        setTwoFactorMessage({ type: 'success', text: 'Two-factor authentication enabled successfully' });
      } catch (verifyError) {
        // Handle specific verification errors
        if (verifyError.message.includes('Invalid verification code')) {
          throw new Error('The code you entered is incorrect. Please check your email for the exact 6-digit code we sent.');
        } else if (verifyError.message.includes('expired')) {
          throw new Error('This verification code has expired. Please try enabling 2FA again to get a new code.');
        } else {
          throw verifyError;
        }
      }
    } catch (error) {
      setTwoFactorMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Disable 2FA
  const handleDisableTwoFactor = async (e) => {
    e.preventDefault();
    try {
      setTwoFactorMessage({ type: '', text: '' });
      setIsSubmitting(true);
      
      if (!disablePassword) {
        throw new Error('Please enter your password to disable 2FA');
      }
      
      const result = await disableTwoFactor(disablePassword);
      
      setTwoFactorEnabled(false);
      setDisablePassword('');
      setTwoFactorMessage({ type: 'success', text: 'Two-factor authentication disabled successfully' });
      
    } catch (error) {
      setTwoFactorMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Set up authenticator app
  const handleSetupAuthenticator = async () => {
    try {
      setTwoFactorMessage({ type: '', text: '' });
      setIsSubmitting(true);
      
      // Call the API to set up authenticator app
      const result = await setupAuthenticator();
      
      // Store the QR code and secret
      setAuthenticatorData(result);
      setAuthenticatorSetupMode(true);
      setTwoFactorMessage({ type: 'info', text: 'Scan the QR code with your authenticator app.' });
      
    } catch (error) {
      setTwoFactorMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Verify authenticator setup
  const handleVerifyAuthenticator = async (e) => {
    e.preventDefault();
    try {
      setTwoFactorMessage({ type: '', text: '' });
      setIsSubmitting(true);
      
      if (!authenticatorCode || authenticatorCode.length < 6) {
        throw new Error('Please enter a valid verification code from your authenticator app');
      }
      
      try {
        // Verify the authenticator code
        const result = await verifyAuthenticatorSetup(authenticatorCode);
        
        setTwoFactorEnabled(true);
        setAuthMethod('authenticator');
        setAuthenticatorSetupMode(false);
        setAuthenticatorCode('');
        setAuthenticatorData(null);
        setTwoFactorMessage({ type: 'success', text: 'Authenticator app successfully set up and enabled for 2FA' });
      } catch (verifyError) {
        // Handle specific verification errors
        if (verifyError.message.includes('Invalid verification code') || verifyError.message.includes('Invalid authenticator code')) {
          throw new Error('The code you entered does not match. Please make sure you entered the current code from your authenticator app.');
        } else {
          throw verifyError;
        }
      }
    } catch (error) {
      setTwoFactorMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };
  
  // Switch between auth methods during setup
  const switchAuthMethod = (method) => {
    setAuthMethod(method);
    setTwoFactorSetupMode(false);
    setAuthenticatorSetupMode(false);
    setTwoFactorMessage({ type: '', text: '' });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c0a483]"></div>
      </div>
    );
  }

  return (
    <div className="admin-content p-3 sm:p-6">
      <div className="mb-4 sm:mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <Cog6ToothIcon className="h-5 w-5 sm:h-6 sm:w-6 text-[#c0a483] mr-2" />
          <h1 className="text-xl sm:text-2xl font-serif font-semibold">Admin Settings</h1>
        </div>
      </div>
      
      {message.text && (
        <div className={`mb-4 sm:mb-6 p-3 sm:p-4 rounded-md text-sm sm:text-base ${
          message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden mb-6 sm:mb-8">
        <div className="p-4 sm:p-8 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-serif mb-3 sm:mb-4">Account Information</h2>
          <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">Update your admin account details and credentials.</p>
          
          <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
              <div>
                <label htmlFor="username" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2 flex items-center">
                  <UserIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-500" />
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2 flex items-center">
                  <EnvelopeIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-500" />
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4"
                  required
                />
              </div>
            </div>

            <div className="border-t border-gray-200 pt-4 sm:pt-8">
              <h3 className="text-base sm:text-lg font-serif mb-4 sm:mb-6 flex items-center">
                <ShieldCheckIcon className="h-5 w-5 sm:h-6 sm:w-6 mr-1 sm:mr-2 text-[#c0a483]" />
                Change Password
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
                <div>
                  <label htmlFor="currentPassword" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2 flex items-center">
                    <KeyIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-500" />
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4"
                    required
                  />
                </div>

                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
                  <div>
                    <label htmlFor="newPassword" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2 flex items-center">
                      <KeyIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-500" />
                      New Password
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4"
                      placeholder="Leave blank to keep current password"
                    />
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2 flex items-center">
                      <KeyIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2 text-gray-500" />
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-4 sm:pt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 sm:px-8 py-2 sm:py-3 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      {/* Two-Factor Authentication Section */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-4 sm:p-8">
          <h2 className="text-lg sm:text-xl font-serif mb-3 sm:mb-4 flex items-center">
            <FingerPrintIcon className="h-5 w-5 sm:h-6 sm:w-6 mr-1 sm:mr-2 text-[#c0a483]" />
            Two-Factor Authentication
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 mb-4 sm:mb-6">
            Enhance your account security by requiring a verification code sent via email during login.
          </p>
          
          {twoFactorMessage.text && (
            <div className={`mb-4 sm:mb-6 p-3 sm:p-4 rounded-md text-xs sm:text-sm ${
              twoFactorMessage.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' 
              : twoFactorMessage.type === 'error' ? 'bg-red-50 text-red-800 border border-red-200'
              : 'bg-blue-50 text-blue-800 border border-blue-200'
            }`}>
              {twoFactorMessage.text}
            </div>
          )}
          
          {twoFactorSetupMode ? (
            // 2FA Setup Mode - Verify code
            <form onSubmit={handleVerifyTwoFactor} className="mb-4 sm:mb-6 border p-3 sm:p-6 rounded-lg bg-gray-50">
              <h3 className="text-base sm:text-lg font-serif mb-2 sm:mb-4">Verify Your Email</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                A verification code has been sent to your email. Enter the 6-digit code below to enable 2FA.
              </p>
              
              <div className="mb-4">
                <label htmlFor="verificationCode" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2">
                  Verification Code
                </label>
                <input
                  type="text"
                  id="verificationCode"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value)}
                  maxLength={6}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4 text-center font-mono text-base sm:text-lg tracking-widest"
                  placeholder="000000"
                  required
                />
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <button
                  type="button"
                  onClick={() => setTwoFactorSetupMode(false)}
                  disabled={isSubmitting}
                  className="px-4 sm:px-5 py-1.5 sm:py-2 border border-gray-300 rounded-md shadow-sm text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300 disabled:bg-gray-200 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !verificationCode}
                  className="px-4 sm:px-5 py-1.5 sm:py-2 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Verifying...' : 'Verify & Enable 2FA'}
                </button>
              </div>
            </form>
          ) : authenticatorSetupMode ? (
            // Authenticator App Setup Mode
            <form onSubmit={handleVerifyAuthenticator} className="mb-4 sm:mb-6 border p-3 sm:p-6 rounded-lg bg-gray-50">
              <h3 className="text-base sm:text-lg font-serif mb-2 sm:mb-4">Set Up Authenticator App</h3>
              <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                Scan the QR code below with your authenticator app (like Google Authenticator, Authy, or Microsoft Authenticator).
              </p>
              
              {authenticatorData?.qrCode && (
                <div className="mb-4 sm:mb-6 flex flex-col items-center">
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow-sm mb-3 sm:mb-4">
                    <img 
                      src={authenticatorData.qrCode} 
                      alt="QR Code for authenticator app" 
                      className="w-36 h-36 sm:w-48 sm:h-48"
                    />
                  </div>
                  
                  <div className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                    <p className="font-medium mb-1">Manual setup code:</p>
                    <p className="font-mono bg-gray-100 p-2 rounded text-xs sm:text-sm select-all">
                      {authenticatorData.secret}
                    </p>
                  </div>
                </div>
              )}
              
              <div className="mb-4">
                <label htmlFor="authenticatorCode" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2">
                  Enter the 6-digit code from your authenticator app
                </label>
                <input
                  type="text"
                  id="authenticatorCode"
                  value={authenticatorCode}
                  onChange={(e) => setAuthenticatorCode(e.target.value)}
                  maxLength={6}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4 text-center font-mono text-base sm:text-lg tracking-widest"
                  placeholder="000000"
                  required
                />
              </div>
              
              <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <button
                  type="button"
                  onClick={() => setAuthenticatorSetupMode(false)}
                  disabled={isSubmitting}
                  className="px-4 sm:px-5 py-1.5 sm:py-2 border border-gray-300 rounded-md shadow-sm text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300 disabled:bg-gray-200 disabled:cursor-not-allowed"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || !authenticatorCode}
                  className="px-4 sm:px-5 py-1.5 sm:py-2 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Verifying...' : 'Verify & Enable 2FA'}
                </button>
              </div>
            </form>
          ) : twoFactorEnabled ? (
            // 2FA Enabled - Disable option
            <div className="mb-4 sm:mb-6 border p-3 sm:p-6 rounded-lg bg-green-50">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3 sm:gap-0">
                <div className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-green-500 flex items-center justify-center mr-3">
                    <ShieldCheckIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-serif">Two-Factor Authentication is Enabled</h3>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Your account is protected with 2FA via {authMethod === 'email' ? 'email' : 'authenticator app'}.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => document.getElementById('disable2faForm').classList.toggle('hidden')}
                  className="mt-2 sm:mt-0 px-3 sm:px-4 py-1.5 sm:py-2 border border-gray-300 rounded-md shadow-sm text-xs sm:text-sm font-medium text-gray-700 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300"
                >
                  Disable 2FA
                </button>
              </div>
              
              <div className="mb-4 p-3 sm:p-4 border border-green-200 rounded-md bg-white">
                <div className="flex items-center mb-2">
                  {authMethod === 'email' ? (
                    <EnvelopeIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mr-2" />
                  ) : (
                    <QrCodeIcon className="h-4 w-4 sm:h-5 sm:w-5 text-green-600 mr-2" />
                  )}
                  <h4 className="font-medium text-green-600 text-sm sm:text-base">
                    {authMethod === 'email' ? 'Email Authentication' : 'Authenticator App'} Active
                  </h4>
                </div>
                <p className="text-xs sm:text-sm text-gray-600">
                  {authMethod === 'email' 
                    ? 'You will receive a verification code via email when logging in.' 
                    : 'You will need to enter a code from your authenticator app when logging in.'}
                </p>
              </div>
              
              <form id="disable2faForm" onSubmit={handleDisableTwoFactor} className="mt-4 sm:mt-6 border-t pt-4 sm:pt-6 hidden">
                <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
                  To disable two-factor authentication, please confirm your password:
                </p>
                <div className="mb-4">
                  <label htmlFor="disablePassword" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1 sm:mb-2">
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="disablePassword"
                    value={disablePassword}
                    onChange={(e) => setDisablePassword(e.target.value)}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] text-xs sm:text-sm h-10 sm:h-12 px-3 sm:px-4"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || !disablePassword}
                  className="px-4 sm:px-5 py-1.5 sm:py-2 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? 'Processing...' : 'Confirm & Disable 2FA'}
                </button>
              </form>
            </div>
          ) : (
            // 2FA Disabled - Enable option
            <div className="mb-4 sm:mb-6 border p-3 sm:p-6 rounded-lg bg-gray-50">
              <div className="flex items-center justify-between mb-4 sm:mb-6">
                <div className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-gray-400 flex items-center justify-center mr-3">
                    <FingerPrintIcon className="h-4 w-4 sm:h-5 sm:w-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-base sm:text-lg font-serif">Two-Factor Authentication is Disabled</h3>
                    <p className="text-xs sm:text-sm text-gray-600">Add an extra layer of security to your account.</p>
                  </div>
                </div>
              </div>
              
              <div className="mb-4 sm:mb-6">
                <h3 className="text-sm sm:text-md font-medium mb-2 sm:mb-3">Choose Authentication Method:</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
                  {/* Email authentication option */}
                  <div 
                    className={`border rounded-lg p-3 sm:p-4 cursor-pointer transition-all ${authMethod === 'email' ? 'border-[#c0a483] bg-[#f8f5f0] shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}
                    onClick={() => switchAuthMethod('email')}
                  >
                    <div className="flex items-center mb-2 sm:mb-3">
                      <EnvelopeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-[#c0a483] mr-2" />
                      <h4 className="font-medium text-sm sm:text-base">Email Authentication</h4>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Receive a verification code via email during login.
                    </p>
                  </div>
                  
                  {/* Authenticator app option */}
                  <div 
                    className={`border rounded-lg p-3 sm:p-4 cursor-pointer transition-all ${authMethod === 'authenticator' ? 'border-[#c0a483] bg-[#f8f5f0] shadow-sm' : 'border-gray-200 hover:border-gray-300'}`}
                    onClick={() => switchAuthMethod('authenticator')}
                  >
                    <div className="flex items-center mb-2 sm:mb-3">
                      <QrCodeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-[#c0a483] mr-2" />
                      <h4 className="font-medium text-sm sm:text-base">Authenticator App</h4>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">
                      Use an authenticator app like Google Authenticator or Authy.
                    </p>
                  </div>
                </div>
              </div>
              
              <div className="flex justify-center sm:justify-end">
                <button
                  type="button"
                  onClick={authMethod === 'email' ? handleEnableTwoFactor : handleSetupAuthenticator}
                  disabled={isSubmitting}
                  className="px-3 sm:px-4 py-1.5 sm:py-2 border border-transparent rounded-md shadow-sm text-xs sm:text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed w-full sm:w-auto"
                >
                  {isSubmitting ? 'Processing...' : `Set Up ${authMethod === 'email' ? 'Email' : 'Authenticator'} 2FA`}
                </button>
              </div>
            </div>
          )}
          
          <div className="border-t border-gray-200 pt-4 sm:pt-6">
            <h3 className="text-xs sm:text-sm font-medium text-gray-700 font-serif mb-2 sm:mb-3">About Two-Factor Authentication</h3>
            <ul className="list-disc pl-4 sm:pl-5 text-xs sm:text-sm text-gray-600 space-y-1 sm:space-y-2">
              <li>When 2FA is enabled, you'll need an additional verification step when logging in.</li>
              <li>Email verification: A code will be sent to your email address and expires after 10 minutes.</li>
              <li>Authenticator app: Use apps like Google Authenticator, Authy, or Microsoft Authenticator to generate time-based codes.</li>
              <li>2FA significantly improves the security of your admin account by requiring something you know (password) and something you have (email access or authenticator app).</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Settings Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
        {/* Account Settings Card */}
        {/* <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <UserIcon className="h-8 w-8 text-[#c0a483] p-1.5 bg-[#f8f5f0] rounded-full mr-3" />
            <h2 className="text-xl font-semibold text-gray-800">Account</h2>
          </div>
          <p className="text-gray-600 mb-4">Update your account information and change your password</p>
          <button
            type="button"
            onClick={() => setActiveTab('account')}
            className="w-full py-2 px-4 bg-[#c0a483] hover:bg-[#b59a7a] text-white rounded-md transition duration-200"
          >
            Manage Account
          </button>
        </div> */}
        
        {/* User Management Card */}
        {/* <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <UsersIcon className="h-8 w-8 text-[#c0a483] p-1.5 bg-[#f8f5f0] rounded-full mr-3" />
            <h2 className="text-xl font-semibold text-gray-800">User Management</h2>
          </div>
          <p className="text-gray-600 mb-4">Add, edit, or remove users and view active/inactive users</p>
          <Link
            to="/admin/dashboard/users"
            className="block w-full py-2 px-4 bg-[#c0a483] hover:bg-[#b59a7a] text-white rounded-md transition duration-200 text-center"
          >
            Manage Users
          </Link>
        </div> */}

        {/* 2FA Settings Card */}
        {/* <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <ShieldCheckIcon className="h-8 w-8 text-[#c0a483] p-1.5 bg-[#f8f5f0] rounded-full mr-3" />
            <h2 className="text-xl font-semibold text-gray-800">Two-Factor Auth</h2>
          </div>
          <p className="text-gray-600 mb-4">Enable two-factor authentication to secure your account</p>
          <button
            type="button"
            onClick={() => setActiveTab('2fa')}
            className="w-full py-2 px-4 bg-[#c0a483] hover:bg-[#b59a7a] text-white rounded-md transition duration-200"
          >
            Manage 2FA
          </button>
        </div> */}
      </div>
    </div>
  );
};

export default AdminSettings; 