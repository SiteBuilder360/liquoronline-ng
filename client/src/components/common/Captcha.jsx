import { useState, useEffect } from 'react';

const Captcha = ({ onCaptchaChange, error, show = false, onRefresh }) => {
  const [captchaValue, setCaptchaValue] = useState('');
  const [captchaKey, setCaptchaKey] = useState(Date.now());
  const [loading, setLoading] = useState(false);
  const [captchaImageUrl, setCaptchaImageUrl] = useState('');

  const fetchCaptchaImage = async (key) => {
    try {
      setLoading(true);
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/captcha?t=${key}`, {
        method: 'GET',
        credentials: 'include', // This ensures cookies are sent
        headers: {
          'Accept': 'image/svg+xml'
        }
      });
      
      if (response.ok) {
        const svgText = await response.text();
        const blob = new Blob([svgText], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        setCaptchaImageUrl(url);
      } else {
        console.error('Failed to fetch CAPTCHA image');
      }
    } catch (error) {
      console.error('Error fetching CAPTCHA:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshCaptcha = () => {
    const newKey = Date.now();
    setCaptchaKey(newKey);
    setCaptchaValue('');
    onCaptchaChange('');
    if (onRefresh) onRefresh();
    
    // Clear any existing errors
    if (error) {
      // This will be handled by parent component
    }
    
    // Fetch new CAPTCHA image
    fetchCaptchaImage(newKey);
  };

  const handleInputChange = (e) => {
    const value = e.target.value;
    setCaptchaValue(value);
    onCaptchaChange(value);
  };

  // Reset captcha value when show changes to false
  useEffect(() => {
    if (!show) {
      setCaptchaValue('');
      onCaptchaChange('');
      // Clean up blob URL
      if (captchaImageUrl) {
        URL.revokeObjectURL(captchaImageUrl);
        setCaptchaImageUrl('');
      }
    }
  }, [show, onCaptchaChange, captchaImageUrl]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (captchaImageUrl) {
        URL.revokeObjectURL(captchaImageUrl);
      }
    };
  }, [captchaImageUrl]);

  // Refresh CAPTCHA when component first becomes visible
  useEffect(() => {
    if (show) {
      // Small delay to ensure component is fully mounted
      setTimeout(() => {
        fetchCaptchaImage(captchaKey);
      }, 100);
    }
  }, [show]);

  if (!show) {
    return null;
  }

  return (
    <div className="captcha-container mt-4 p-4 border border-gray-200 rounded-md bg-gray-50">
      <label className="block text-sm font-medium text-gray-700 mb-2">
        Security Verification
      </label>
      
      <div className="flex items-center space-x-3 mb-3">
        <div className="relative">
          {loading && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
            </div>
          )}
          <img
            src={captchaImageUrl}
            alt="CAPTCHA security verification image"
            className="border border-gray-300 rounded"
            onClick={refreshCaptcha}
            style={{ cursor: 'pointer' }}
          />
        </div>
        <button 
          type="button" 
          onClick={refreshCaptcha}
          className="flex items-center justify-center w-10 h-10 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
          title="Refresh CAPTCHA"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
      
      <input
        type="text"
        placeholder="Enter the characters shown above"
        value={captchaValue}
        onChange={handleInputChange}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
        autoComplete="off"
      />
      
      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
      
      <p className="text-xs text-gray-500 mt-1">
        Please enter the characters shown in the image above to verify you're human.
      </p>
    </div>
  );
};

export default Captcha; 