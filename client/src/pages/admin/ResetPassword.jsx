import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import Captcha from '../../components/common/Captcha';
import axios from 'axios';
import { toast } from 'react-toastify';

const ResetPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState("admin");

  // CAPTCHA states
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaValue, setCaptchaValue] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  // Get email and userType from location state
  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
    if (location.state?.userType) {
      setUserType(location.state.userType);
    } else {
      // If no userType provided, redirect back to login
      navigate("/admin");
    }
  }, [location.state, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setCaptchaError('');

    if (newPassword !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }

    // Show CAPTCHA if not already shown
    if (!showCaptcha) {
      setShowCaptcha(true);
      return;
    }
    
    // Validate CAPTCHA
    if (!captchaValue.trim()) {
      setCaptchaError('Please complete the CAPTCHA verification');
      return;
    }

    setLoading(true);

    try {
      // Determine the correct API endpoint based on user type
      let apiEndpoint = '';
      
      if (userType === 'sales') {
        apiEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/sales-rep/reset-password';
      } else {
        // Both admin and superadmin use the same endpoint
        apiEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/admin/reset-password';
      }

      const response = await axios.post(apiEndpoint, {
        email,
        code,
        newPassword,
        captcha: captchaValue,
        role: userType === 'sales' ? undefined : (userType === 'superadmin' ? 'superadmin' : 'admin')
      }, {
        withCredentials: true
      });

      setMessage(response.data.message || response.data.msg || "Password reset successfully");
      // Navigate to login page after successful password reset
      setTimeout(() => {
        navigate("/admin", { 
          state: { 
            message: "Password reset successfully. You can now login with your new password." 
          } 
        });
      }, 2000);
    } catch (err) {
      console.error("Error:", err.response?.data);
      const errorMessage = err.response?.data?.message || err.response?.data?.msg || "An error occurred. Please try again.";
      if (errorMessage.includes('CAPTCHA')) {
        setCaptchaError(errorMessage);
        // Reset CAPTCHA on error
        setCaptchaValue('');
      } else {
        setError(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-serif font-bold text-gray-900">
            Reset Your Password
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Enter the reset code sent to your email and your new password.
          </p>
          {/* Show user type indicator */}
          <div className="mt-4 text-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#c0a483] text-white">
              {userType === 'sales' ? 'Sales Representative' : 
               userType === 'superadmin' ? 'Super Administrator' : 'Administrator'}
            </span>
          </div>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
        {message && (
          <div className="rounded-md bg-green-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm font-medium text-green-800">{message}</p>
              </div>
            </div>
          </div>
        )}
        {error && (
          <div className="rounded-md bg-red-50 p-4">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm font-medium text-red-800">{error}</p>
              </div>
            </div>
          </div>
        )}
          <div className="rounded-md shadow-sm space-y-4">
              <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Email address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                autoComplete="email"
                  required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] focus:z-10 sm:text-sm"
                  placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                readOnly
                />
            </div>
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-gray-700">
                  Reset Code
                </label>
                <input
                  id="code"
                  name="code"
                  type="text"
                  required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] focus:z-10 sm:text-sm"
                  placeholder="Enter reset code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                />
              </div>
              <div>
              <label htmlFor="new-password" className="block text-sm font-medium text-gray-700">
                  New Password
                </label>
                <input
                id="new-password"
                name="new-password"
                  type="password"
                autoComplete="new-password"
                  required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] focus:z-10 sm:text-sm"
                placeholder="Enter new password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div>
              <label htmlFor="confirm-password" className="block text-sm font-medium text-gray-700">
                Confirm New Password
                </label>
                <input
                id="confirm-password"
                name="confirm-password"
                  type="password"
                autoComplete="new-password"
                  required
                className="mt-1 appearance-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] focus:z-10 sm:text-sm"
                  placeholder="Confirm new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>

          {/* CAPTCHA Component */}
          <Captcha
            show={showCaptcha}
            onCaptchaChange={setCaptchaValue}
            error={captchaError}
          />

            <div>
              <button
                type="submit"
                disabled={loading}
                className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-colors duration-300"
              >
              {loading ? "Resetting..." : showCaptcha ? "Verify & Reset Password" : "Reset Password"}
              </button>
            </div>
          </form>
        <div className="text-center">
          <Link
            to="/admin"
            className="font-medium text-[#c0a483] hover:text-black transition-colors duration-300"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword; 