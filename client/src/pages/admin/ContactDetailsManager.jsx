import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { CheckIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';

const ContactDetailsManager = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [formData, setFormData] = useState({
    address: {
      office: '',
      city: '',
      province: '',
      postalCode: '',
      country: ''
    },
    phone: '',
    email: '',
    socialMedia: {
      twitter: '',
      instagram: '',
      facebook: '',
      tiktok: ''
    }
  });

  // Fetch contact details from the API
  useEffect(() => {
    const fetchContactDetails = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/customizations/contact_details');
        
        if (response.ok) {
          const data = await response.json();
          if (data && data.content) {
            setFormData(data.content);
          }
        }
      } catch (error) {
        console.error('Error fetching contact details:', error);
        setError('Failed to load contact details. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchContactDetails();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.includes('.')) {
      // Handle nested properties (e.g., 'address.office')
      const [parent, child] = name.split('.');
      setFormData({
        ...formData,
        [parent]: {
          ...formData[parent],
          [child]: value
        }
      });
    } else {
      // Handle top-level properties
      setFormData({
        ...formData,
        [name]: value
      });
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      // Create form data for API request
      const formDataObj = new FormData();
      formDataObj.append('content', JSON.stringify(formData));
      
      // Send to the API
      const response = await fetch('/api/customizations/contact_details', {
        method: 'POST',
        body: formDataObj
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update contact details');
      }
      
      const updatedData = await response.json();
      console.log('Updated contact details:', updatedData);
      
      // Set success message
      setSuccess('Contact details updated successfully!');
      
      // Dispatch custom event for real-time updates
      const timestamp = Date.now().toString();
      localStorage.setItem('contactDetailsLastUpdate', timestamp);
      
      window.dispatchEvent(new CustomEvent('customizationUpdate', { 
        detail: { section: 'contact_details', content: updatedData.content } 
      }));
      console.log('Dispatched customizationUpdate event for contact details');
      
    } catch (error) {
      console.error('Error updating contact details:', error);
      setError(`Failed to update contact details: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  // Format the address for display in the preview
  const getFormattedAddress = () => {
    const { office, city, province, postalCode, country } = formData.address;
    return [
      office,
      city && province ? `${city}, ${province}` : city || province,
      country,
      postalCode
    ].filter(Boolean).join('\n');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 font-serif">Contact Details Manager</h1>
        <p className="text-gray-600 mt-1 font-serif">
          Update the contact information displayed in the footer.
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-md">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-green-500">
              <CheckIcon className="h-5 w-5" />
            </div>
            <div className="ml-3 flex-grow">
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

      {/* Contact Details Form */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Address Section */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Office Address</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="address.office" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Office/Street Address
                </label>
                <input
                  type="text"
                  name="address.office"
                  id="address.office"
                  value={formData.address.office}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="4808 50 St."
                />
              </div>
              <div>
                <label htmlFor="address.city" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  City
                </label>
                <input
                  type="text"
                  name="address.city"
                  id="address.city"
                  value={formData.address.city}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="Red Deer"
                />
              </div>
              <div>
                <label htmlFor="address.province" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Province/State
                </label>
                <input
                  type="text"
                  name="address.province"
                  id="address.province"
                  value={formData.address.province}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="AB"
                />
              </div>
              <div>
                <label htmlFor="address.postalCode" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Postal/ZIP Code
                </label>
                <input
                  type="text"
                  name="address.postalCode"
                  id="address.postalCode"
                  value={formData.address.postalCode}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="T4N 1X5"
                />
              </div>
              <div>
                <label htmlFor="address.country" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Country
                </label>
                <input
                  type="text"
                  name="address.country"
                  id="address.country"
                  value={formData.address.country}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="Canada"
                />
              </div>
            </div>
          </div>

          {/* Contact Info Section */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Phone Number
                </label>
                <input
                  type="text"
                  name="phone"
                  id="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="1 833 306 SELL"
                />
              </div>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  id="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="support@liquoronline.ca"
                />
              </div>
            </div>
          </div>

          {/* Social Media Section */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Social Media</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="socialMedia.twitter" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Twitter URL
                </label>
                <input
                  type="url"
                  name="socialMedia.twitter"
                  id="socialMedia.twitter"
                  value={formData.socialMedia.twitter}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="https://twitter.com/"
                />
              </div>
              <div>
                <label htmlFor="socialMedia.instagram" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Instagram URL
                </label>
                <input
                  type="url"
                  name="socialMedia.instagram"
                  id="socialMedia.instagram"
                  value={formData.socialMedia.instagram}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="https://www.instagram.com/liquoronlineliquor/"
                />
              </div>
              <div>
                <label htmlFor="socialMedia.facebook" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  Facebook URL
                </label>
                <input
                  type="url"
                  name="socialMedia.facebook"
                  id="socialMedia.facebook"
                  value={formData.socialMedia.facebook}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="https://www.facebook.com/LiquorOn1ine"
                />
              </div>
              <div>
                <label htmlFor="socialMedia.tiktok" className="block text-sm font-medium text-gray-700 font-serif mb-1">
                  TikTok URL
                </label>
                <input
                  type="url"
                  name="socialMedia.tiktok"
                  id="socialMedia.tiktok"
                  value={formData.socialMedia.tiktok}
                  onChange={handleChange}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
                  placeholder="https://www.tiktok.com/@liquoronline"
                />
              </div>
            </div>
          </div>

          {/* Preview Section */}
          <div className="border-b border-gray-200 pb-6">
            <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Preview</h2>
            <div className="bg-gray-50 p-4 rounded-md">
              <h3 className="text-[#6ec1e4] text-xl uppercase font-bold mb-4">Contact Us</h3>
              <div className="space-y-4 text-gray-600">
                <div>
                  <span className="text-black font-bold">Head Office:</span>
                  <span className="whitespace-pre-line">
                    &nbsp;{getFormattedAddress()}
                  </span>
                </div>
                <div>
                  <span className="text-black font-bold">Tel:</span>
                  <span>&nbsp;{formData.phone}</span>
                </div>
                <div>
                  <span className="text-black font-bold">Email:</span>
                  <span>&nbsp;{formData.email}</span>
                </div>
                <div className="flex space-x-4 mt-6">
                  <span className="font-bold">Social:</span>
                  {formData.socialMedia.twitter && <span>Twitter</span>}
                  {formData.socialMedia.instagram && <span>Instagram</span>}
                  {formData.socialMedia.facebook && <span>Facebook</span>}
                  {formData.socialMedia.tiktok && <span>TikTok</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isLoading ? (
                <>
                  <span className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2"></span>
                  Saving...
                </>
              ) : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactDetailsManager; 