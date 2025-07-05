import React, { useState, useEffect } from 'react';
import { 
  CheckIcon, 
  ExclamationCircleIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

const ProductImageManager = () => {
  const [activeTab, setActiveTab] = useState('recommendations');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);
  
  // Recommendation settings state
  const [recommendationSettings, setRecommendationSettings] = useState({
    width: '',
    height: '',
    aspectRatio: '',
    description: ''
  });
  
  // Trending settings state
  const [trendingSettings, setTrendingSettings] = useState({
    width: '',
    height: '',
    aspectRatio: '',
    description: ''
  });

  // Load existing settings on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        setLoading(true);
        
        // Fetch recommendation settings
        const recommendationResponse = await fetch('/api/recommendation-image-settings');
        if (recommendationResponse.ok) {
          const recommendationData = await recommendationResponse.json();
          setRecommendationSettings({
            width: recommendationData.width || '',
            height: recommendationData.height || '',
            aspectRatio: recommendationData.aspectRatio || '',
            description: recommendationData.description || ''
          });
        }
        
        // Fetch trending settings
        const trendingResponse = await fetch('/api/trending-image-settings');
        if (trendingResponse.ok) {
          const trendingData = await trendingResponse.json();
          setTrendingSettings({
            width: trendingData.width || '',
            height: trendingData.height || '',
            aspectRatio: trendingData.aspectRatio || '',
            description: trendingData.description || ''
          });
        }
      } catch (error) {
        console.error('Error fetching image settings:', error);
        setError('Failed to load settings. Please try again.');
      } finally {
        setLoading(false);
      }
    };
    
    fetchSettings();
  }, []);

  const handleRecommendationChange = (e) => {
    const { name, value } = e.target;
    setRecommendationSettings(prevSettings => ({
      ...prevSettings,
      [name]: value
    }));
  };

  const handleTrendingChange = (e) => {
    const { name, value } = e.target;
    setTrendingSettings(prevSettings => ({
      ...prevSettings,
      [name]: value
    }));
  };

  const handleSubmit = async (e, type) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      const settings = type === 'recommendations' ? recommendationSettings : trendingSettings;
      const endpoint = type === 'recommendations' ? '/api/recommendation-image-settings' : '/api/trending-image-settings';
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          width: settings.width ? parseInt(settings.width) : null,
          height: settings.height ? parseInt(settings.height) : null,
          aspectRatio: settings.aspectRatio || null,
          description: settings.description || null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || `Failed to update ${type} image settings`);
      }

      const updatedSettings = await response.json();
      console.log(`${type} image settings updated successfully:`, updatedSettings);
      
      setSuccess(`${type.charAt(0).toUpperCase() + type.slice(1)} image settings updated successfully!`);
      toast.success(`${type.charAt(0).toUpperCase() + type.slice(1)} image settings updated successfully!`);
      
      // Clear success message after 3 seconds
      setTimeout(() => {
        setSuccess(null);
      }, 3000);
      
    } catch (error) {
      console.error(`Error updating ${type} image settings:`, error);
      setError(error.message);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderImageForm = (settings, handleChange, type) => (
    <form onSubmit={(e) => handleSubmit(e, type)} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor={`${type}-width`} className="block text-sm font-medium text-gray-700 mb-2">
            Recommended Width (px)
          </label>
          <input
            type="number"
            name="width"
            id={`${type}-width`}
            value={settings.width}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            placeholder="e.g., 300"
          />
          <p className="mt-1 text-xs text-gray-500">
            Recommended width in pixels for optimal display quality in {type}.
          </p>
        </div>
        
        <div>
          <label htmlFor={`${type}-height`} className="block text-sm font-medium text-gray-700 mb-2">
            Recommended Height (px)
          </label>
          <input
            type="number"
            name="height"
            id={`${type}-height`}
            value={settings.height}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            placeholder="e.g., 300"
          />
          <p className="mt-1 text-xs text-gray-500">
            Recommended height in pixels for optimal display quality in {type}.
          </p>
        </div>
        
        <div>
          <label htmlFor={`${type}-aspectRatio`} className="block text-sm font-medium text-gray-700 mb-2">
            Aspect Ratio
          </label>
          <input
            type="text"
            name="aspectRatio"
            id={`${type}-aspectRatio`}
            value={settings.aspectRatio}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            placeholder="e.g., 1:1, 4:3, 16:9"
          />
          <p className="mt-1 text-xs text-gray-500">
            Recommended aspect ratio (e.g., 1:1 for square, 4:3, 16:9).
          </p>
        </div>
        
        <div>
          <label htmlFor={`${type}-description`} className="block text-sm font-medium text-gray-700 mb-2">
            Additional Notes
          </label>
          <input
            type="text"
            name="description"
            id={`${type}-description`}
            value={settings.description}
            onChange={handleChange}
            className="w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            placeholder="e.g., For best quality and consistent display"
          />
          <p className="mt-1 text-xs text-gray-500">
            Additional guidance for {type} image display.
          </p>
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-gray-50 border border-gray-200 rounded-md p-6">
        <h3 className="text-lg font-medium text-gray-800 mb-4">Current {type.charAt(0).toUpperCase() + type.slice(1)} Settings Preview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Width:</span>
              <span className="text-sm text-gray-800">{settings.width || 'Not set'} px</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Height:</span>
              <span className="text-sm text-gray-800">{settings.height || 'Not set'} px</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">Aspect Ratio:</span>
              <span className="text-sm text-gray-800">{settings.aspectRatio || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm font-medium text-gray-600">File Size:</span>
              <span className="text-sm text-gray-800">Max 2MB (automatic)</span>
            </div>
          </div>
        </div>
        {settings.description && (
          <div className="mt-3 p-2 bg-white rounded border border-gray-200">
            <p className="text-sm text-gray-600 italic">"{settings.description}"</p>
          </div>
        )}
      </div>

      {/* Submit Button */}
      <div className="flex justify-end">
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2 bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {loading ? (
            <>
              <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></span>
              Saving...
            </>
          ) : `Save ${type.charAt(0).toUpperCase() + type.slice(1)} Image Settings`}
        </button>
      </div>
    </form>
  );

  return (
    <div className="bg-white rounded-lg shadow-sm">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0">
            <PhotoIcon className="h-8 w-8 text-gray-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Product Image Settings</h1>
            <p className="text-gray-600">
              Configure the image dimensions and aspect ratio for product images in different sections.
            </p>
          </div>
        </div>
      </div>

      <div className="p-6">
        {/* Success Message */}
        {success && (
          <div className="mb-6 flex items-center p-4 bg-green-50 border-l-4 border-green-400 rounded-md">
            <CheckIcon className="h-5 w-5 text-green-400 mr-3" />
            <span className="text-green-700">{success}</span>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-6 flex items-center p-4 bg-red-50 border-l-4 border-red-400 rounded-md">
            <ExclamationCircleIcon className="h-5 w-5 text-red-400 mr-3" />
            <span className="text-red-700">{error}</span>
          </div>
        )}

        {/* Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('recommendations')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'recommendations'
                    ? 'border-[#c0a483] text-[#c0a483]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Recommendations
              </button>
              <button
                onClick={() => setActiveTab('trending')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'trending'
                    ? 'border-[#c0a483] text-[#c0a483]'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Trending Products
              </button>
            </nav>
          </div>
        </div>

        {/* Info Section */}
        <div className="mb-8 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-md">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                How {activeTab === 'recommendations' ? 'Recommendation' : 'Trending'} Image Settings Work
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>These settings define the optimal dimensions for product images in the {activeTab} section</li>
                  <li>They help maintain consistent image quality and layout across the {activeTab} carousel</li>
                  <li>Images will be automatically resized to fit within these constraints while maintaining aspect ratio</li>
                  <li>Changes apply immediately to all {activeTab} product images on the homepage</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Tab Content */}
        {activeTab === 'recommendations' && renderImageForm(recommendationSettings, handleRecommendationChange, 'recommendations')}
        {activeTab === 'trending' && renderImageForm(trendingSettings, handleTrendingChange, 'trending')}

        {/* Best Practices */}
        <div className="mt-8 bg-green-50 border-l-4 border-green-400 p-4 rounded-md">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">Product Image Best Practices</h3>
              <div className="mt-2 text-sm text-green-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>Use consistent dimensions across all product images for uniform appearance</li>
                  <li>Recommended size: 300x300px works well for the carousel layout</li>
                  <li>Square images (1:1 aspect ratio) provide the most consistent display</li>
                  <li>Ensure good lighting and high contrast for product details</li>
                  <li>Keep file sizes under 2MB for fast loading</li>
                  <li>Use white or transparent backgrounds for product focus</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductImageManager; 