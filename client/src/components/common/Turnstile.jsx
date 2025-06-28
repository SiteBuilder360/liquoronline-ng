import { useState, useEffect, useRef } from 'react';

const Turnstile = ({ onCaptchaChange, error, show = false, onRefresh }) => {
  const [turnstileValue, setTurnstileValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [widgetId, setWidgetId] = useState(null);
  const turnstileRef = useRef(null);

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';

  const renderTurnstile = () => {
    if (window.turnstile && turnstileRef.current && !widgetId) {
      setLoading(true);
      try {
        const id = window.turnstile.render(turnstileRef.current, {
          sitekey: siteKey,
          callback: (token) => {
            setTurnstileValue(token);
            onCaptchaChange(token);
            setLoading(false);
          },
          'error-callback': (error) => {
            console.error('Turnstile error:', error);
            setLoading(false);
            if (onRefresh) onRefresh();
          },
          'expired-callback': () => {
            setTurnstileValue('');
            onCaptchaChange('');
            if (onRefresh) onRefresh();
          },
          theme: 'light',
          size: 'normal'
        });
        setWidgetId(id);
      } catch (error) {
        console.error('Failed to render Turnstile:', error);
        setLoading(false);
      }
    }
  };

  const refreshTurnstile = () => {
    if (window.turnstile && widgetId !== null) {
      window.turnstile.reset(widgetId);
    }
    setTurnstileValue('');
    onCaptchaChange('');
    if (onRefresh) onRefresh();
  };

  // Load Turnstile script
  useEffect(() => {
    if (!window.turnstile) {
      const script = document.createElement('script');
      script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
      script.async = true;
      script.defer = true;
      script.onload = () => {
        if (show) {
          setTimeout(renderTurnstile, 100);
        }
      };
      document.head.appendChild(script);
      
      return () => {
        // Cleanup script if component unmounts
        if (document.head.contains(script)) {
          document.head.removeChild(script);
        }
      };
    } else if (show) {
      renderTurnstile();
    }
  }, [show]);

  // Reset when show changes to false
  useEffect(() => {
    if (!show) {
      setTurnstileValue('');
      onCaptchaChange('');
      if (window.turnstile && widgetId !== null) {
        window.turnstile.remove(widgetId);
        setWidgetId(null);
      }
    }
  }, [show, widgetId, onCaptchaChange]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (window.turnstile && widgetId !== null) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [widgetId]);

  if (!show) {
    return null;
  }

  return (
    <div className="turnstile-container mt-4 p-4 border border-gray-200 rounded-md bg-gray-50">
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
          <div ref={turnstileRef}></div>
        </div>
        <button 
          type="button" 
          onClick={refreshTurnstile}
          className="flex items-center justify-center w-10 h-10 text-gray-600 hover:text-gray-800 hover:bg-gray-100 rounded-full transition-colors"
          title="Refresh Verification"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
        </button>
      </div>
      
      {error && (
        <p className="text-red-500 text-sm mt-1">{error}</p>
      )}
      
      <p className="text-xs text-gray-500 mt-1">
        This site is protected by Cloudflare Turnstile for enhanced security.
      </p>
    </div>
  );
};

export default Turnstile; 