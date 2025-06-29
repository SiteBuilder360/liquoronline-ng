import { useState, useEffect, useRef } from 'react';

const Turnstile = ({ onCaptchaChange, error, show = false, onRefresh }) => {
  const [turnstileValue, setTurnstileValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [widgetId, setWidgetId] = useState(null);
  const turnstileRef = useRef(null);
  const isRenderingRef = useRef(false);

  const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || '1x00000000000000000000AA';

  const renderTurnstile = () => {
    // Prevent multiple simultaneous renders
    if (isRenderingRef.current || !window.turnstile || !turnstileRef.current || widgetId !== null) {
      return;
    }

    // Check if there's already a Turnstile widget in this element
    if (turnstileRef.current.children.length > 0) {
      return;
    }

    isRenderingRef.current = true;
    setLoading(true);
    
    try {
      const id = window.turnstile.render(turnstileRef.current, {
        sitekey: siteKey,
        callback: (token) => {
          setTurnstileValue(token);
          onCaptchaChange(token);
          setLoading(false);
          isRenderingRef.current = false;
        },
        'error-callback': (error) => {
          console.error('Turnstile error:', error);
          setLoading(false);
          isRenderingRef.current = false;
          if (onRefresh) onRefresh();
        },
        'expired-callback': () => {
          setTurnstileValue('');
          onCaptchaChange('');
          isRenderingRef.current = false;
          if (onRefresh) onRefresh();
        },
        theme: 'light',
        size: 'flexible'
      });
      setWidgetId(id);
    } catch (error) {
      console.error('Failed to render Turnstile:', error);
      setLoading(false);
      isRenderingRef.current = false;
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

  const cleanupWidget = () => {
    if (window.turnstile && widgetId !== null) {
      try {
        window.turnstile.remove(widgetId);
      } catch (error) {
        console.warn('Error removing Turnstile widget:', error);
      }
      setWidgetId(null);
    }
    isRenderingRef.current = false;
    
    // Clear the container as a backup
    if (turnstileRef.current) {
      turnstileRef.current.innerHTML = '';
    }
  };

  // Load Turnstile script
  useEffect(() => {
    if (!show) return;

    const loadAndRender = () => {
      if (!window.turnstile) {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
        script.async = true;
        script.defer = true;
        script.onload = () => {
          setTimeout(renderTurnstile, 100);
        };
        document.head.appendChild(script);
        
        return () => {
          if (document.head.contains(script)) {
            document.head.removeChild(script);
          }
        };
      } else {
        setTimeout(renderTurnstile, 50);
      }
    };

    const cleanup = loadAndRender();
    
    return () => {
      if (cleanup) cleanup();
      cleanupWidget();
    };
  }, [show]);

  // Reset when show changes to false
  useEffect(() => {
    if (!show) {
      setTurnstileValue('');
      onCaptchaChange('');
      cleanupWidget();
    }
  }, [show]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanupWidget();
    };
  }, []);

  if (!show) {
    return null;
  }

  return (
    <div className="turnstile-container mt-6 mb-6 w-full">
      <div className="w-full">
        <div className="relative w-full">
          {loading && (
            <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center rounded">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-900"></div>
            </div>
          )}
          <div ref={turnstileRef} className="w-full"></div>
        </div>
      </div>
      
      {error && (
        <p className="text-red-500 text-sm mt-3 text-center">{error}</p>
      )}
    </div>
  );
};

export default Turnstile; 