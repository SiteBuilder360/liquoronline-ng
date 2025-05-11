import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { verifyLoginToken } from '../utils/emailOnlyAuth';
import { saveUserInfo, saveAuthToken } from '../utils/userAuth';
import { useUserAuth } from '../contexts/UserAuthContext';
import { toast } from 'react-toastify';

// Helper to get query parameters
const useQuery = () => {
  return new URLSearchParams(useLocation().search);
};

const VerifyLoginPage = () => {
  const [verifyingToken, setVerifyingToken] = useState(true);
  const [verificationSuccessful, setVerificationSuccessful] = useState(false);
  const [error, setError] = useState(null);
  const [redirectCountdown, setRedirectCountdown] = useState(null);
  const query = useQuery();
  const navigate = useNavigate();
  const { isAuthenticated, login } = useUserAuth();
  
  // Get token from URL query parameter
  const token = query.get('token');
  
  // First effect: Verify token on mount
  useEffect(() => {
    document.title = 'Verifying Login - Liquor Online';
    
    // If already authenticated, redirect to home without attempting token verification
    if (isAuthenticated) {
      navigate('/');
      return;
    }
    
    // If no token in URL, show error
    if (!token) {
      setError('Invalid login link. No verification token found.');
      setVerifyingToken(false);
      return;
    }
    
    // Check if this token has already been processed successfully
    const processedTokens = JSON.parse(localStorage.getItem('processedLoginTokens') || '[]');
    if (processedTokens.includes(token)) {
      // Token already processed, redirect without verifying again
      setVerificationSuccessful(true);
      setRedirectCountdown(10);
      return;
    }
    
    // Verify the token
    const verifyToken = async () => {
      try {
        setVerifyingToken(true);
        
        // Call the verification API
        const response = await verifyLoginToken(token);
        
        if (response.success && response.user) {
          // Save auth token if present
          if (response.token) {
            saveAuthToken(response.token);
          }
          
          // Save user info
          saveUserInfo(response.user);
          
          // Directly update user context
          login({ emailToken: token });
          
          // Show success message
          toast.success('You have successfully signed in');
          
          // Set verification as successful and start countdown
          setVerificationSuccessful(true);
          setRedirectCountdown(10); // 10 seconds
          
          // Store this token as processed to prevent repeat verification attempts
          const updatedProcessedTokens = [...processedTokens, token];
          localStorage.setItem('processedLoginTokens', JSON.stringify(updatedProcessedTokens));
          
          // Limit the number of stored tokens to prevent localStorage bloat
          if (updatedProcessedTokens.length > 10) {
            localStorage.setItem('processedLoginTokens', 
              JSON.stringify(updatedProcessedTokens.slice(-10)));
          }
        } else {
          setError('Invalid or expired login link. Please request a new one.');
        }
      } catch (err) {
        console.error('Token verification error:', err);
        setError(err.message || 'Failed to verify login link. Please try again.');
      } finally {
        setVerifyingToken(false);
      }
    };
    
    verifyToken();
  }, [token, navigate, isAuthenticated, login]);
  
  // Second effect: Handle countdown timer for redirect
  useEffect(() => {
    let timer;
    
    if (redirectCountdown !== null && redirectCountdown > 0) {
      timer = setTimeout(() => {
        setRedirectCountdown(prev => prev - 1);
      }, 1000); // Update every second
    } else if (redirectCountdown === 0) {
      // Only redirect when countdown reaches 0
      navigate('/');
    }
    
    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [redirectCountdown, navigate]);

  return (
    <div className="container mx-auto max-w-md px-4 py-16">
      <div className="bg-white shadow-md rounded-lg p-8">
        <h1 className="text-2xl font-bold text-center mb-6">Verifying Your Login</h1>
        
        {verifyingToken ? (
          <div className="flex flex-col items-center justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c0a483] mb-4"></div>
            <p className="text-gray-600">Verifying your login link...</p>
          </div>
        ) : error ? (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        ) : (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 mb-6">
            <div className="flex">
              <div className="ml-3">
                <p className="text-sm text-green-700 font-medium">Welcome back!</p>
                <p className="text-sm text-green-700 mt-1">
                  Your email login was successful. You'll be redirected to the homepage in {redirectCountdown} second{redirectCountdown !== 1 ? 's' : ''}.
                </p>
              </div>
            </div>
          </div>
        )}
        
        <div className="text-center mt-6">
          <button
            onClick={() => navigate('/my-account')}
            className="text-[#c0a483] hover:text-[#b0957a] underline"
          >
            Return to login page
          </button>
        </div>
      </div>
    </div>
  );
};

export default VerifyLoginPage; 