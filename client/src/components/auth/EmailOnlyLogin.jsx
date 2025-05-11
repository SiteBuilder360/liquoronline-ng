import { useState } from 'react';
import { EnvelopeIcon, ArrowPathIcon } from '@heroicons/react/24/outline';
import { requestLoginLink } from '../../utils/emailOnlyAuth';
import { toast } from 'react-toastify';

/**
 * Email-only login component that allows users to request a login link via email
 */
const EmailOnlyLogin = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [error, setError] = useState(null);
  const [emailTouched, setEmailTouched] = useState(false);

  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEmailTouched(true);
    
    if (!email.trim()) {
      setError('Please enter your email address');
      return;
    }
    
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setSubmitting(true);
    setError(null);
    
    try {
      // Call the API to request a login link
      const response = await requestLoginLink(email);
      
      if (response.success) {
        // Show success message
        setEmailSent(true);
        toast.success('Login link sent! Please check your email.');
        
        // Clear form after short delay
        setTimeout(() => {
          setEmail('');
          setEmailTouched(false);
        }, 3000);
      } else {
        setError(response.message || 'Failed to send login link. Please try again.');
      }
    } catch (err) {
      // Handle specific error cases
      if (err.status === 404) {
        setError('Email not found. Please register an account first.');
      } else {
        setError(err.message || 'Failed to send login link. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };
  
  const handleReset = () => {
    setEmailSent(false);
    setError(null);
    setEmail('');
    setEmailTouched(false);
  };
  
  const handleBlur = () => {
    setEmailTouched(true);
    if (!email.trim()) {
      setError('Please enter your email address');
    } else if (!validateEmail(email)) {
      setError('Please enter a valid email address');
    } else {
      setError(null);
    }
  };
  
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (emailTouched) {
      if (!e.target.value.trim()) {
        setError('Please enter your email address');
      } else if (!validateEmail(e.target.value)) {
        setError('Please enter a valid email address');
      } else {
        setError(null);
      }
    }
  };

  return (
    <div className="border-t border-gray-200 mt-6 pt-6">
      <div className="flex items-center mb-4">
        <EnvelopeIcon className="h-5 w-5 mr-2 text-gray-600" />
        <h3 className="text-lg font-medium">Login with Email only</h3>
      </div>
      
      <p className="text-sm text-gray-600 mb-4">
        Don't want to remember a password? Get a secure login link sent to your email.
      </p>
      
      {emailSent ? (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-4">
          <div className="flex">
            <div className="ml-3">
              <p className="text-sm text-green-700">
                Login link sent! Check your email and click the link to sign in.
              </p>
              <button
                onClick={handleReset}
                className="mt-2 text-sm text-green-700 underline hover:text-green-900"
              >
                Send another link
              </button>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border-l-4 border-red-500 p-3 text-red-700 text-sm">
              {error}
            </div>
          )}
          
          <div>
            <label htmlFor="email-login" className="block text-gray-600 mb-2">
              Email address <span className="text-red-500">*</span>
            </label>
            <input
              id="email-login"
              type="email"
              value={email}
              onChange={handleEmailChange}
              onBlur={handleBlur}
              placeholder="Your email address"
              className={`w-full p-3 border ${error && emailTouched ? 'border-red-500' : 'border-gray-300'} focus:border-[#c0a483] focus:outline-none`}
              required
              disabled={submitting}
            />
          </div>
          
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#c0a483] hover:bg-[#b0957a] text-white py-3 font-medium transition-colors disabled:bg-gray-400 flex justify-center items-center"
          >
            {submitting ? (
              <>
                <ArrowPathIcon className="animate-spin h-5 w-5 mr-2" />
                SENDING...
              </>
            ) : (
              'GET LOGIN LINK'
            )}
          </button>
        </form>
      )}
    </div>
  );
};

export default EmailOnlyLogin; 