import { useState, useEffect } from 'react';

export const useSEOSettings = () => {
  const [seoSettings, setSEOSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSEOSettings = async () => {
      try {
        const response = await fetch('/api/seo-settings/status');
        const data = await response.json();
        
        if (data.success) {
          setSEOSettings(data);
        } else {
          // CLIENT REQUIREMENT: Default to NO search engine visibility
          setSEOSettings({ indexingEnabled: false });
        }
      } catch (err) {
        console.error('Error fetching SEO settings:', err);
        setError(err);
        // CLIENT REQUIREMENT: Default to NO search engine visibility
        setSEOSettings({ indexingEnabled: false });
      } finally {
        setLoading(false);
      }
    };

    fetchSEOSettings();
  }, []);

  return { seoSettings, loading, error };
}; 