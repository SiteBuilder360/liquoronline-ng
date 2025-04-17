import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowUpTrayIcon, 
  XMarkIcon, 
  CheckIcon, 
  ExclamationCircleIcon 
} from '@heroicons/react/24/outline';

// Import the images directly so we can get their real paths
import vintageCollectionsBanner from '../../assets/images/banner1.jpg';

const EditArrivals = () => {
  // State for form data
  const [formData, setFormData] = useState({
    tagline: 'NEW ARRIVALS',
    title: 'Vintage Collections',
    buttonText: 'Shop now',
    buttonLink: '/shop?collection=vintage',
    imagePreview: null,
  });

  // Ref to the real file input
  const fileInputRef = useRef(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  // Load existing content on component mount
  useEffect(() => {
    // We're getting values directly from our code
    // In a normal application, this might come from an API or localStorage
    setFormData({
      tagline: 'NEW ARRIVALS',
      title: 'Vintage Collections',
      buttonText: 'Shop now',
      buttonLink: '/shop?collection=vintage',
      imagePreview: vintageCollectionsBanner,
    });
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.match('image.*')) {
      setError('Please select an image file (png, jpg, jpeg)');
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      setError('Image size should be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData({
        ...formData,
        imagePreview: reader.result,
      });
    };
    reader.readAsDataURL(file);
    setError(null);
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      // In a real application, you'd upload the image to a server
      // and update database values. Since we're making a frontend-only
      // solution, we'll use localStorage to persist the changes.
      
      // Save to localStorage
      localStorage.setItem('newArrivalsData', JSON.stringify(formData));
      
      // Simulate a delay for better user experience
      setTimeout(() => {
        setSuccess('New Arrivals section updated successfully!');
        setIsLoading(false);
        
        // Trigger a page reload to reflect changes
        // In a real app, you might use state management to update components
        window.location.reload();
      }, 1000);
    } catch (error) {
      setError('An error occurred while updating the section.');
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 font-serif">Edit New Arrivals Section</h1>
        <p className="text-gray-600 mt-1 font-serif">
          Update the content and image for the New Arrivals section on the homepage.
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-green-500">
              <CheckIcon className="h-5 w-5" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-green-700 font-serif">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-red-500">
              <ExclamationCircleIcon className="h-5 w-5" />
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-700 font-serif">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <div className="space-y-6">
          {/* Preview */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Preview</h2>
            <div className="relative h-[200px] sm:h-[240px] overflow-hidden group rounded-lg">
              {formData.imagePreview ? (
                <img 
                  src={formData.imagePreview} 
                  alt="New Arrivals Preview" 
                  className="w-full h-full object-cover transition-all duration-300"
                />
              ) : (
                <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                  <p className="text-gray-500">No image selected</p>
                </div>
              )}
              <div className="absolute inset-0 flex flex-col justify-center p-4 sm:p-8">
                <span className="text-white uppercase tracking-wide text-xs sm:text-sm font-medium">
                  {formData.tagline}
                </span>
                <h3 className="text-white text-3xl sm:text-4xl font-bold mt-1">
                  {formData.title}
                </h3>
                <button 
                  type="button"
                  className="mt-3 md:mt-4 bg-[#b12a2a] hover:bg-[#c0a483] text-white py-1 sm:py-2 px-4 sm:px-6 rounded-full inline-block w-fit"
                >
                  {formData.buttonText}
                </button>
              </div>
            </div>
          </div>

          {/* Content Fields */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Content</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Tagline */}
              <div>
                <label htmlFor="tagline" className="block text-sm font-medium text-gray-700 font-serif">
                  Tagline
                </label>
                <input
                  type="text"
                  name="tagline"
                  id="tagline"
                  value={formData.tagline}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                />
                <p className="mt-1 text-sm text-gray-500">
                  The small text displayed above the title (like "NEW ARRIVALS").
                </p>
              </div>
              
              {/* Title */}
              <div>
                <label htmlFor="title" className="block text-sm font-medium text-gray-700 font-serif">
                  Title
                </label>
                <input
                  type="text"
                  name="title"
                  id="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                />
                <p className="mt-1 text-sm text-gray-500">
                  The main heading for this section (like "Vintage Collections").
                </p>
              </div>
              
              {/* Button Text */}
              <div>
                <label htmlFor="buttonText" className="block text-sm font-medium text-gray-700 font-serif">
                  Button Text
                </label>
                <input
                  type="text"
                  name="buttonText"
                  id="buttonText"
                  value={formData.buttonText}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Text displayed on the call-to-action button.
                </p>
              </div>
              
              {/* Button Link */}
              <div>
                <label htmlFor="buttonLink" className="block text-sm font-medium text-gray-700 font-serif">
                  Button Link
                </label>
                <input
                  type="text"
                  name="buttonLink"
                  id="buttonLink"
                  value={formData.buttonLink}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Where the button should link to (e.g., "/shop?collection=vintage").
                </p>
              </div>
            </div>
          </div>

          {/* Image Upload */}
          <div>
            <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Background Image</h2>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md">
              <div className="space-y-1 text-center">
                <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
                <div className="flex text-sm text-gray-600">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer font-medium text-[#c0a483] hover:text-[#7e6a54] focus-within:outline-none"
                  >
                    <span>Upload a file</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      ref={fileInputRef}
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                  </label>
                  <p className="pl-1">or drag and drop</p>
                </div>
                <p className="text-xs text-gray-500">
                  PNG, JPG, GIF up to 2MB
                </p>
              </div>
            </div>
            {formData.imagePreview && (
              <div className="mt-2 text-sm text-gray-500 flex items-center">
                <span className="mr-2">Current image:</span>
                <span className="text-[#c0a483]">banner1.jpg</span>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, imagePreview: null })}
                  className="ml-2 text-red-500 hover:text-red-700"
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-[#c0a483] hover:bg-[#7e6a54] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483]"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Saving...
                </>
              ) : (
                'Save Changes'
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditArrivals; 