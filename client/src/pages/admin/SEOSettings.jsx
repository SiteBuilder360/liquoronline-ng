import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { 
  GlobeAltIcon, 
  CheckCircleIcon, 
  XCircleIcon,
  InformationCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

const SEOSettings = () => {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seoSettings, setSeoSettings] = useState(null);
  const [indexingEnabled, setIndexingEnabled] = useState(false);

  // Fetch SEO settings
  const fetchSEOSettings = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/seo-settings', {
        credentials: 'include'
      });
      const data = await response.json();
      
      if (data.success) {
        setSeoSettings(data.data);
        setIndexingEnabled(data.data.indexingEnabled);
      } else {
        toast.error('Failed to fetch SEO settings');
      }
    } catch (error) {
      console.error('Error fetching SEO settings:', error);
      toast.error('Error fetching SEO settings');
    } finally {
      setLoading(false);
    }
  };

  // Save SEO settings
  const handleSave = async () => {
    setSaving(true);
    try {
      const response = await fetch('/api/seo-settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          indexingEnabled
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        setSeoSettings(data.data);
        toast.success('SEO settings updated successfully');
      } else {
        toast.error(data.message || 'Failed to update SEO settings');
      }
    } catch (error) {
      console.error('Error updating SEO settings:', error);
      toast.error('Error updating SEO settings');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    fetchSEOSettings();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c0a483]"></div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <GlobeAltIcon className="h-8 w-8 text-gray-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">SEO Settings</h1>
            <p className="text-gray-600">
              Control search engine indexing for your website
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Info Section */}
        <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-md">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                How SEO Settings Work
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>These settings control whether search engines can index your website</li>
                  <li>Changes apply immediately to both robots.txt and meta tags</li>
                  <li>When disabled, your site won't appear in search results</li>
                  <li>Admin and API areas are always blocked from indexing for security</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Current Status */}
        <div className="mb-6 p-4 rounded-lg border-2 border-dashed border-gray-300">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <div className="flex items-center">
                {indexingEnabled ? (
                  <CheckCircleIcon className="h-6 w-6 text-green-500 mr-2" />
                ) : (
                  <XCircleIcon className="h-6 w-6 text-red-500 mr-2" />
                )}
                <span className="text-lg font-semibold text-gray-900">
                  Current Status: {indexingEnabled ? 'Indexing Enabled' : 'Indexing Disabled'}
                </span>
              </div>
            </div>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${
              indexingEnabled ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {indexingEnabled ? 'ENABLED' : 'DISABLED'}
            </span>
          </div>
        </div>

        {/* Settings Form */}
        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Engine Indexing Control</h3>
            
            <div className="space-y-4">
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="indexing-enabled"
                    type="checkbox"
                    checked={indexingEnabled}
                    onChange={(e) => setIndexingEnabled(e.target.checked)}
                    className="focus:ring-[#c0a483] h-4 w-4 text-[#c0a483] border-gray-300 rounded"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="indexing-enabled" className="font-medium text-gray-900">
                    Enable Search Engine Indexing
                  </label>
                  <p className="text-gray-600">
                    Allow search engines like Google to index and display your website in search results.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Information Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-start">
                <InformationCircleIcon className="h-5 w-5 text-green-500 mt-0.5 mr-2" />
                <div>
                  <h4 className="font-medium text-green-900">When Enabled</h4>
                  <p className="text-sm text-green-700 mt-1">
                    Search engines can crawl and index your website. Your site will appear in search results.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-start">
                <ExclamationTriangleIcon className="h-5 w-5 text-red-500 mt-0.5 mr-2" />
                <div>
                  <h4 className="font-medium text-red-900">When Disabled</h4>
                  <p className="text-sm text-red-700 mt-1">
                    Search engines are blocked from indexing your website. Your site won't appear in search results.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Technical Details */}
          <div className="bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Technical Details</h4>
            <div className="text-sm text-gray-600 space-y-1">
              <p>• This setting controls both robots.txt and meta robots tags</p>
              <p>• Changes take effect immediately across the entire website</p>
              <p>• Search engines may take time to respect the changes</p>
              <p>• Admin and API areas are always blocked from indexing</p>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex justify-end pt-4 border-t border-gray-200">
            <button
              onClick={handleSave}
              disabled={saving}
              className={`px-6 py-2 rounded-md font-medium text-white transition-colors ${
                saving
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-[#b12a2a] hover:bg-[#c0a483] focus:ring-2 focus:ring-[#c0a483] focus:ring-offset-2'
              }`}
            >
              {saving ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></div>
                  Saving...
                </div>
              ) : (
                'Save SEO Settings'
              )}
            </button>
          </div>
        </div>

        {/* Last Updated */}
        {seoSettings && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <p className="text-sm text-gray-500">
              Last updated: {new Date(seoSettings.lastUpdated).toLocaleString()}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SEOSettings; 