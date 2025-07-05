import React, { useState, useEffect, useRef } from 'react';
import { 
  ArrowUpTrayIcon, 
  XMarkIcon, 
  CheckIcon, 
  ExclamationCircleIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline';
import { Tabs, TabList, Tab, TabPanel } from 'react-tabs';
import 'react-tabs/style/react-tabs.css';
import { uploadToMinIO } from '../../utils/minioUpload';
import { toast } from 'react-hot-toast';

// Import default images
import vintageCollectionsBanner from '../../assets/images/banner1.jpg';
import winesBanner from '../../assets/images/banner2.jpg';
import logoBanner from '../../assets/images/banner11.jpg';
import headerBanner from '../../assets/images/banner12.jpg';
import promoBanner from '../../assets/images/banner13.jpg';
import testimonialBg from '../../assets/images/banner12.jpg';
import featurePanel1 from '../../assets/images/banner13.jpg';
import featurePanel2 from '../../assets/images/banner14.jpg';
import featurePanel3 from '../../assets/images/banner15.jpg';

const ContentManager = () => {
  const [tabIndex, setTabIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [customizations, setCustomizations] = useState({});
  const fileInputRef = useRef(null);

  // Define default content for each section
  const defaultContent = {
    logo: {
      imageUrl: logoBanner,
      title: 'LIQUOR ONLINE',
      subtitle: 'Premium Liquor Store',
    },
    header: {
      leftContent: 'GROW YOUR SALES ONLINE! START SELLING LIQUOR ON YOUR OWN WEBSITE TODAY',
      rightContent: 'PRICES AND OTHER OPTIONS ARE AVAILABLE AT LIQUORONLINE.CA/PRICING',
    },
    vintage_collections: {
      imageUrl: vintageCollectionsBanner,
      tagline: 'NEW ARRIVALS',
      title: 'Vintage Collections',
      buttonText: 'Shop now',
      buttonLink: '/shop?collection=vintage'
    },
    fine_wines: {
      imageUrl: winesBanner,
      tagline: 'SPECIAL SELECTION',
      title: 'Fine Red & White Wines',
      buttonText: 'Shop now',
      buttonLink: '/shop?category=wine'
    },
    special_deal: {
      imageUrl: promoBanner,
      tagline: 'LIQUOR ONLINE',
      title: 'FINE WINE, SPIRITS & BEER SINCE 2021',
      description: 'Liquor Online provides over 1600 Alberta Retailers with up to date SKUs, Images, Descriptions, and Customized Pricing to match specific Inventories.',
      buttonText: 'DISCOVERY',
      buttonLink: '/shop?special=true',
      imageSizeRequirements: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9',
        description: 'For best resolution on all devices'
      }
    },
    testimonial_background: {
      imageUrl: testimonialBg,
      title: 'Testimonial Background',
      imageSizeRequirements: {
        width: 1920,
        height: 1080,
        aspectRatio: '16:9',
        description: 'Choose a darker image that allows white text to be easily readable'
      }
    },
    feature_panels: {
      panel1: {
        imageUrl: featurePanel1,
        smallHeading: 'No Commitment',
        mainHeading: 'WINE IN TIME CLUB',
        linkText: 'JOIN NOW',
        linkUrl: '/contact'
      },
      panel2: {
        imageUrl: featurePanel2,
        smallHeading: '',
        mainHeading: 'LIQUOR ONLINE',
        linkText: 'CONTACT US TODAY',
        linkUrl: '/contact'
      },
      panel3: {
        imageUrl: featurePanel3,
        smallHeading: 'Virtual',
        mainHeading: 'TASTING & EVENTS',
        linkText: 'LEARN MORE',
        linkUrl: '/private-commercial'
      }
    },
    newsletter: {
      heading: 'Sign up for our newsletter',
      subheading: 'Keep updated with the latest and greatest from Liquor Online Ltd.'
    },
    email_logo: {
      imageUrl: null,
      alt: 'Email Logo',
      width: 150,
      height: 60,
      imageSizeRequirements: {
        width: 150,
        height: 60,
        aspectRatio: '2.5:1',
        description: 'Logo that will be displayed in all email communications. Recommended size: 150x60px for optimal display across email clients.'
      }
    },
    product_image_settings: {
      title: 'Product Image Display Settings',
      imageSizeRequirements: {
        width: 800,
        height: 800,
        aspectRatio: '1:1',
        description: 'Optimal dimensions for product images to ensure consistent display across all product pages'
      }
    }
  };

  // Functions to handle section titles for UI
  const getSectionTitle = (section) => {
    switch(section) {
      case 'logo': return 'Logo';
      case 'header': return 'Header Banner';
      case 'vintage_collections': return 'Vintage Collections Banner';
      case 'fine_wines': return 'Fine Wines Banner';
      case 'special_deal': return 'Special Deal Banner';
      case 'testimonial_background': return 'Testimonial Background';
      case 'feature_panels': return 'Feature Panels';
      case 'newsletter': return 'Newsletter';
      case 'email_logo': return 'Email Logo';
      case 'product_image_settings': return 'Product Image Settings';
      default: return section;
    }
  };

  // Load customizations from the database on component mount
  useEffect(() => {
    const fetchCustomizations = async () => {
      try {
        setIsLoading(true);
        const response = await fetch('/api/customizations');
        
        if (!response.ok) {
          throw new Error('Failed to fetch customizations');
        }
        
        const data = await response.json();
        
        // Convert array to object with section as key
        const customizationsObj = {};
        data.forEach(item => {
          customizationsObj[item.section] = item.content;
        });
        
        setCustomizations(customizationsObj);
      } catch (error) {
        console.error('Error fetching customizations:', error);
        setError('Failed to load customizations. Please try again.');
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchCustomizations();
  }, []);

  // Get content for a specific section (from DB or defaults)
  const getSectionContent = (section) => {
    return customizations[section] || defaultContent[section] || {};
  };

  // Handle form submit for updating a section
  const handleSubmit = async (section, data) => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      // Handle different data structures - some sections send { formData, imageSizeRequirements }
      const formData = data.formData || data;
      const imageSizeRequirements = data.imageSizeRequirements || null;
      
      console.log(`Submitting ${section} update with data:`, formData);
      console.log(`Image size requirements:`, imageSizeRequirements);
      
      // Create form data for API request
      const apiFormData = new FormData();
      
      // Special handling for feature_panels section
      if (section === 'feature_panels') {
        const { panel1Image, panel2Image, panel3Image, ...panelsData } = formData;
        
        // Add content as a JSON string
        apiFormData.append('content', JSON.stringify(panelsData));
        
        // Add panel images if available
        if (panel1Image instanceof File) {
          apiFormData.append('panel1_image', panel1Image);
        }
        if (panel2Image instanceof File) {
          apiFormData.append('panel2_image', panel2Image);
        }
        if (panel3Image instanceof File) {
          apiFormData.append('panel3_image', panel3Image);
        }
      } else {
        // Regular handling for other sections
        // Remove the image property from formData if it's a File object
        // Since we'll handle it separately
        const contentData = { ...formData };
        delete contentData.image;
        
        // Add content as a JSON string
        apiFormData.append('content', JSON.stringify(contentData));
        
        // Add image if it's a File object
        if (formData.image instanceof File) {
          apiFormData.append('image', formData.image);
        }
      }
      
      // Add image size requirements if provided
      if (imageSizeRequirements) {
        apiFormData.append('imageSizeRequirements', JSON.stringify(imageSizeRequirements));
      }
      
      // Send to the API
      const response = await fetch(`/api/customizations/${section}`, {
        method: 'POST',
        body: apiFormData
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to update content');
      }
      
      const updatedCustomization = await response.json();
      console.log(`Received updated ${section} data:`, updatedCustomization);
      
      // Update local state - ensure image size requirements are included
      const updatedContent = {
        ...updatedCustomization.content,
        imageSizeRequirements: updatedCustomization.imageSizeRequirements || updatedCustomization.content.imageSizeRequirements
      };
      
      setCustomizations({
        ...customizations,
        [section]: updatedContent
      });
      
      // If updating header, trigger an immediate update to NavBar
      if (section === 'header') {
        // Set a timestamp in localStorage to trigger updates across browser tabs
        const timestamp = Date.now().toString();
        localStorage.setItem('headerLastUpdate', timestamp);
        console.log('Updated headerLastUpdate in localStorage to', timestamp);
        
        // Dispatch custom event for the current tab
        window.dispatchEvent(new CustomEvent('customizationUpdate', { 
          detail: { section: 'header', content: updatedCustomization.content } 
        }));
        console.log('Dispatched customizationUpdate event with data');

        // As a failsafe, refresh the right content directly in the DOM
        try {
          // Try to force a direct DOM update as a last resort
          const rightText = document.querySelector('.header-right-text');
          const rightLink = document.querySelector('.header-right-link');
          
          if (rightText && rightLink && updatedCustomization.content) {
            // Update text node content directly if elements exist
            const content = updatedCustomization.content;
            if (content.rightTextBefore) {
              rightText.textContent = content.rightTextBefore + ' ';
            }
            if (content.rightLinkText) {
              rightLink.textContent = content.rightLinkText;
            }
            if (content.rightLinkURL) {
              rightLink.setAttribute('href', content.rightLinkURL);
            }
            console.log('Applied direct DOM updates to header banner');
          }
        } catch (domError) {
          console.error('Failed to apply direct DOM updates:', domError);
        }
      }
      
      // If updating logo, trigger an immediate update to NavBar
      if (section === 'logo') {
        // Set a timestamp in localStorage to trigger updates across browser tabs
        const timestamp = Date.now().toString();
        localStorage.setItem('logoLastUpdate', timestamp);
        console.log('Updated logoLastUpdate in localStorage to', timestamp);
        
        // Dispatch custom event for the current tab
        window.dispatchEvent(new CustomEvent('customizationUpdate', { 
          detail: { section: 'logo', content: updatedCustomization.content } 
        }));
        console.log('Dispatched customizationUpdate event for logo with data');
      }
      
      // If updating newsletter, trigger an immediate update to the Footer
      if (section === 'newsletter') {
        // Set a timestamp in localStorage to trigger updates across browser tabs
        const timestamp = Date.now().toString();
        localStorage.setItem('newsletterLastUpdate', timestamp);
        console.log('Updated newsletterLastUpdate in localStorage to', timestamp);
        
        // Dispatch custom event for the current tab
        window.dispatchEvent(new CustomEvent('customizationUpdate', { 
          detail: { section: 'newsletter', content: updatedCustomization.content } 
        }));
        console.log('Dispatched customizationUpdate event for newsletter with data');
      }
      
      setSuccess(`${getSectionTitle(section)} updated successfully!`);
      
      // Reset any file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (error) {
      console.error('Error updating content:', error);
      setError(`Failed to update content: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="bg-white p-4 sm:p-6 rounded-lg shadow-sm border border-gray-200">
        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 font-serif">Website Content Manager</h1>
        <p className="text-sm sm:text-base text-gray-600 mt-1 font-serif">
          Update the content and images for different sections of the website.
        </p>
      </div>

      {/* Success Message */}
      {success && (
        <div className="bg-green-50 border-l-4 border-green-500 p-3 sm:p-4 rounded-md">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-green-500">
              <CheckIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="ml-2 sm:ml-3 flex-grow">
              <p className="text-xs sm:text-sm text-green-700 font-serif">{success}</p>
            </div>
          </div>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="bg-red-50 border-l-4 border-red-500 p-3 sm:p-4 rounded-md">
          <div className="flex items-center">
            <div className="flex-shrink-0 text-red-500">
              <ExclamationCircleIcon className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="ml-2 sm:ml-3">
              <p className="text-xs sm:text-sm text-red-700 font-serif">{error}</p>
            </div>
          </div>
        </div>
      )}

      {/* Tabs for different content sections */}
      <div className="bg-white p-3 sm:p-6 rounded-lg shadow-sm border border-gray-200">
        <Tabs selectedIndex={tabIndex} onSelect={index => setTabIndex(index)}>
          <div className="overflow-x-auto -mx-3 sm:mx-0 px-3 sm:px-0">
            <TabList className="flex flex-nowrap min-w-max sm:flex-wrap border-b border-gray-200 mb-4 sm:mb-6 pb-1">
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Logo & Brand</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Email Logo</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Header Banner</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Vintage Collections</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Fine Wines</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Special Deal Banner</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Testimonial Background</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Product Image Settings</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Feature Panels</Tab>
              <Tab className="px-2 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm cursor-pointer hover:text-[#c0a483] focus:outline-none border-b-2 border-transparent ui-selected:border-[#c0a483] ui-selected:text-[#c0a483] whitespace-nowrap">Newsletter</Tab>
            </TabList>
          </div>

          {/* Logo & Brand */}
          <TabPanel className="px-1 sm:px-0 pt-5">
            <LogoSection 
              content={getSectionContent('logo')} 
              onSubmit={(data) => handleSubmit('logo', data)}
              isLoading={isLoading}
            />
          </TabPanel>

          {/* Email Logo */}
          <TabPanel className="px-1 sm:px-0 pt-5">
            <EmailLogoSection 
              content={getSectionContent('email_logo')} 
              onSubmit={(data) => handleSubmit('email_logo', data)}
              isLoading={isLoading}
            />
          </TabPanel>

          {/* Header Banner */}
          <TabPanel className="px-1 sm:px-0 pt-5">
            <HeaderSection 
              content={getSectionContent('header')} 
              onSubmit={(data) => handleSubmit('header', data)}
              isLoading={isLoading}
            />
          </TabPanel>

          {/* Vintage Collections */}
          <TabPanel className="px-1 sm:px-0 ">
            <BannerSection 
              content={getSectionContent('vintage_collections')} 
              onSubmit={(data) => handleSubmit('vintage_collections', data)}
              isLoading={isLoading}
              title="Vintage Collections Banner"
            />
          </TabPanel>

          {/* Fine Wines */}
          <TabPanel className="px-1 sm:px-0 ">
            <BannerSection 
              content={getSectionContent('fine_wines')} 
              onSubmit={(data) => handleSubmit('fine_wines', data)}
              isLoading={isLoading}
              title="Fine Wines Banner"
            />
          </TabPanel>

          {/* Special Deal */}
          <TabPanel className="px-1 sm:px-0">
            <BannerSection 
              content={getSectionContent('special_deal')}
              onSubmit={(formData) => handleSubmit('special_deal', formData)}
              isLoading={isLoading}
              title="Special Deal Banner"
            />
          </TabPanel>

          {/* Testimonial Background */}
          <TabPanel className="px-1 sm:px-0 ">
            <TestimonialBgSection 
              content={getSectionContent('testimonial_background')}
              onSubmit={(formData) => handleSubmit('testimonial_background', formData)}
              isLoading={isLoading}
            />
          </TabPanel>

          {/* Product Image Settings */}
          <TabPanel className="px-1 sm:px-0 ">
            <ProductImageSection 
              content={getSectionContent('product_image_settings')}
              onSubmit={(formData) => handleSubmit('product_image_settings', formData)}
              isLoading={isLoading}
            />
          </TabPanel>

          {/* Feature Panels */}
          <TabPanel className="px-1 sm:px-0 ">
            <FeaturePanelsSection
              content={getSectionContent('feature_panels')}
              onSubmit={(formData) => handleSubmit('feature_panels', formData)}
              isLoading={isLoading}
            />
          </TabPanel>

          {/* Newsletter */}
          <TabPanel className="px-1 sm:px-0">
            <NewsletterSection
              content={getSectionContent('newsletter')}
              onSubmit={(formData) => handleSubmit('newsletter', formData)}
              isLoading={isLoading}
            />
          </TabPanel>
        </Tabs>
      </div>
    </div>
  );
};

// Logo Section Component
const LogoSection = ({ content, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    logoType: content.logoType || 'image', // 'image' or 'text'
    imageUrl: content.imageUrl || null,
    textLogo: content.textLogo || 'LIQUOR ONLINE',
    image: null
  });
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    setFormData({
      logoType: content.logoType || 'image',
      imageUrl: content.imageUrl || null,
      textLogo: content.textLogo || 'LIQUOR ONLINE',
      image: null
    });
  }, [content]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleLogoTypeChange = (type) => {
    setFormData({
      ...formData,
      logoType: type
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.match('image.*')) {
      toast.error('Please select an image file (png, jpg, jpeg)');
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData({
        ...formData,
        imageUrl: reader.result,
        image: file,
        logoType: 'image'
      });
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Logo Type</h2>
        <div className="flex space-x-2 sm:space-x-4 mb-4 sm:mb-6">
          <button
            type="button"
            onClick={() => handleLogoTypeChange('image')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-md ${
              formData.logoType === 'image' 
                ? 'bg-[#b12a2a] text-white' 
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Image Logo
          </button>
          <button
            type="button"
            onClick={() => handleLogoTypeChange('text')}
            className={`px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm rounded-md ${
              formData.logoType === 'text' 
                ? 'bg-[#b12a2a] text-white' 
                : 'bg-gray-200 text-gray-700'
            }`}
          >
            Text Logo
          </button>
        </div>

        {formData.logoType === 'image' ? (
          <div className="flex flex-col items-center p-3 sm:p-4 border border-dashed border-gray-300 rounded-md bg-gray-50">
            {formData.imageUrl ? (
              <div className="relative">
                <img 
                  src={formData.imageUrl} 
                  alt="Logo preview image" 
                  className="h-12 sm:h-16 object-contain mx-auto mb-3 sm:mb-4"
                />
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, imageUrl: null, image: null })}
                  className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                >
                  <XMarkIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                </button>
              </div>
            ) : (
              <div className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">No logo image uploaded</div>
            )}
            
            <div className="flex items-center justify-center w-full">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                accept="image/*"
                className="hidden"
              />
              <button
                type="button"
                onClick={triggerFileInput}
                className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              >
                <ArrowUpTrayIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                {formData.imageUrl ? 'Change Logo' : 'Upload Logo'}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-3 sm:space-y-4">
            <div>
              <label htmlFor="textLogo" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
                Text Logo
              </label>
              <input
                type="text"
                id="textLogo"
                name="textLogo"
                value={formData.textLogo}
                onChange={handleChange}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                placeholder="LIQUOR ONLINE"
              />
              <p className="mt-1 text-xs sm:text-sm text-gray-500">
                Enter the text to be displayed as your logo.
              </p>
            </div>
            
            <div className="p-3 sm:p-4 border border-gray-300 rounded-md bg-gray-50">
              <h3 className="text-xs sm:text-sm font-medium text-gray-700 mb-1 sm:mb-2">Preview:</h3>
              <div className="flex justify-center p-2">
                <span className="text-lg sm:text-xl font-bold font-serif">
                  {formData.textLogo || 'LIQUOR ONLINE'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isLoading ? (
            <>
              <span className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-t-2 border-b-2 border-white mr-1 sm:mr-2"></span>
              Saving...
            </>
          ) : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

// Header Section Component
const HeaderSection = ({ content, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    leftContent: content.leftContent || 'GROW YOUR SALES ONLINE! START SELLING LIQUOR ON YOUR OWN WEBSITE TODAY',
    rightTextBefore: content.rightTextBefore || 'PRICES AND OTHER OPTIONS ARE AVAILABLE AT',
    rightLinkText: content.rightLinkText || 'LIQUORONLINE.CA/PRICING',
    rightLinkURL: content.rightLinkURL || 'https://liquoronline.ca/pricing/'
  });

  useEffect(() => {
    setFormData({
      leftContent: content.leftContent || 'GROW YOUR SALES ONLINE! START SELLING LIQUOR ON YOUR OWN WEBSITE TODAY',
      rightTextBefore: content.rightTextBefore || 'PRICES AND OTHER OPTIONS ARE AVAILABLE AT',
      rightLinkText: content.rightLinkText || 'LIQUORONLINE.CA/PRICING',
      rightLinkURL: content.rightLinkURL || 'https://liquoronline.ca/pricing/'
    });
  }, [content]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Header Banner Preview</h2>
        <div className="w-full bg-gray-100 p-3 sm:p-4 rounded-lg">
          <div className="w-full bg-[#6c8d7f] text-white p-2 sm:p-3 rounded font-serif">
            <div className="container mx-auto flex flex-col md:flex-row justify-center items-center">
              <div className="w-full md:w-1/2 text-center md:text-right pr-0 md:pr-6 py-1 md:py-2">
                <p className="text-xs sm:text-sm uppercase tracking-wider leading-relaxed font-normal">
                  {formData.leftContent}
                </p>
              </div>
              <div className="hidden md:block h-12 w-px bg-white/30"></div>
              <div className="w-full md:w-1/2 text-center md:text-left pl-0 md:pl-6 py-1 md:py-2">
                <p className="text-xs sm:text-sm uppercase tracking-wider leading-relaxed font-normal">
                  {formData.rightTextBefore} <span className="hover:text-[#c0a483]">{formData.rightLinkText}</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Left Content</h2>
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          <div>
            <label htmlFor="leftContent" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Left Side Text
            </label>
            <input
              type="text"
              name="leftContent"
              id="leftContent"
              value={formData.leftContent}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            />
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              The text displayed on the left side of the header banner.
            </p>
          </div>
        </div>
      </div>
      
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Right Content</h2>
        <div className="grid grid-cols-1 gap-4 sm:gap-6">
          <div>
            <label htmlFor="rightTextBefore" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Text Before Link
            </label>
            <input
              type="text"
              name="rightTextBefore"
              id="rightTextBefore"
              value={formData.rightTextBefore}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            />
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              The text displayed before the link.
            </p>
          </div>
          
          <div>
            <label htmlFor="rightLinkText" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Link Text
            </label>
            <input
              type="text"
              name="rightLinkText"
              id="rightLinkText"
              value={formData.rightLinkText}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            />
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              The text for the link (will be highlighted on hover).
            </p>
          </div>
          
          <div>
            <label htmlFor="rightLinkURL" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Link URL
            </label>
            <input
              type="url"
              name="rightLinkURL"
              id="rightLinkURL"
              value={formData.rightLinkURL}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            />
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              The URL where the link should point to.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isLoading ? (
            <>
              <span className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-t-2 border-b-2 border-white mr-1 sm:mr-2"></span>
              Saving...
            </>
          ) : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

// Banner Section Component (for both Vintage Collections and Fine Wines)
const BannerSection = ({ content, onSubmit, isLoading, title }) => {
  const [formData, setFormData] = useState({
    tagline: content.tagline || 'NEW ARRIVALS',
    title: content.title || 'Collection Title',
    buttonText: content.buttonText || 'Shop now',
    buttonLink: content.buttonLink || '/shop',
    imageUrl: content.imageUrl || null,
    image: null
  });

  const [imageSizeRequirements, setImageSizeRequirements] = useState({
    width: content.imageSizeRequirements?.width || '',
    height: content.imageSizeRequirements?.height || '',
    aspectRatio: content.imageSizeRequirements?.aspectRatio || '',
    description: content.imageSizeRequirements?.description || ''
  });
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    setFormData({
      tagline: content.tagline || 'NEW ARRIVALS',
      title: content.title || 'Collection Title',
      buttonText: content.buttonText || 'Shop now',
      buttonLink: content.buttonLink || '/shop',
      imageUrl: content.imageUrl || null,
      image: null
    });

    setImageSizeRequirements({
      width: content.imageSizeRequirements?.width || '',
      height: content.imageSizeRequirements?.height || '',
      aspectRatio: content.imageSizeRequirements?.aspectRatio || '',
      description: content.imageSizeRequirements?.description || ''
    });
  }, [content]);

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
      toast.error('Please select an image file (png, jpg, jpeg)');
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData({
        ...formData,
        imageUrl: reader.result,
        image: file
      });
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleImageSizeRequirementsChange = (e) => {
    const { name, value } = e.target;
    setImageSizeRequirements({
      ...imageSizeRequirements,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ formData, imageSizeRequirements });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">{title} Preview</h2>
        <div className="relative h-[200px] sm:h-[240px] overflow-hidden group rounded-lg">
          {formData.imageUrl ? (
            <img 
              src={formData.imageUrl} 
              alt="Banner preview image" 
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

        <div className="mt-4 flex flex-col items-center">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <button
            type="button"
            onClick={triggerFileInput}
            className="flex items-center px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors mb-3"
          >
            <ArrowUpTrayIcon className="h-5 w-5 mr-2" />
            {formData.imageUrl ? 'Change Banner Image' : 'Upload Banner Image'}
          </button>
          
          {/* Display image size requirements if set */}
          {(imageSizeRequirements.width || imageSizeRequirements.height || imageSizeRequirements.aspectRatio || imageSizeRequirements.description) && (
            <div className="text-center text-xs text-gray-600 max-w-sm">
              <p className="font-medium text-gray-700 mb-1">Recommended Image Specifications:</p>
              {imageSizeRequirements.width && imageSizeRequirements.height && (
                <p>Size: {imageSizeRequirements.width} x {imageSizeRequirements.height} pixels</p>
              )}
              {imageSizeRequirements.aspectRatio && (
                <p>Aspect Ratio: {imageSizeRequirements.aspectRatio}</p>
              )}
              {imageSizeRequirements.description && (
                <p className="italic">{imageSizeRequirements.description}</p>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Banner Content</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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
              The main heading for this section.
            </p>
          </div>
          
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
              The URL the button should link to (e.g., '/shop?category=wine').
            </p>
          </div>
        </div>
      </div>

      {/* Image Size Requirements Section */}
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Image Size Requirements</h2>
        <p className="text-sm text-gray-600 mb-4">
          Set the recommended image dimensions for end users when uploading banner images. Leave all fields empty to restore default banner dimensions.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="width" className="block text-sm font-medium text-gray-700 font-serif">
              Recommended Width (px)
            </label>
            <input
              type="number"
              name="width"
              id="width"
              value={imageSizeRequirements.width}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
              placeholder="e.g., 1920"
            />
            <p className="mt-1 text-sm text-gray-500">
              Recommended width in pixels for optimal display quality.
            </p>
          </div>
          
          <div>
            <label htmlFor="height" className="block text-sm font-medium text-gray-700 font-serif">
              Recommended Height (px)
            </label>
            <input
              type="number"
              name="height"
              id="height"
              value={imageSizeRequirements.height}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
              placeholder="e.g., 1080"
            />
            <p className="mt-1 text-sm text-gray-500">
              Recommended height in pixels for optimal display quality.
            </p>
          </div>
          
          <div>
            <label htmlFor="aspectRatio" className="block text-sm font-medium text-gray-700 font-serif">
              Aspect Ratio
            </label>
            <input
              type="text"
              name="aspectRatio"
              id="aspectRatio"
              value={imageSizeRequirements.aspectRatio}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
              placeholder="e.g., 16:9"
            />
            <p className="mt-1 text-sm text-gray-500">
              Recommended aspect ratio (e.g., 16:9, 4:3, 1:1).
            </p>
          </div>
          
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 font-serif">
              Additional Notes
            </label>
            <input
              type="text"
              name="description"
              id="description"
              value={imageSizeRequirements.description}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
              placeholder="e.g., For best resolution on all devices"
            />
            <p className="mt-1 text-sm text-gray-500">
              Additional guidance for users uploading images.
            </p>
          </div>
        </div>
      </div>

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
  );
};

// Testimonial Background Section Component
const TestimonialBgSection = ({ content, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    imageUrl: content.imageUrl || null,
    image: null
  });

  const [imageSizeRequirements, setImageSizeRequirements] = useState({
    width: content.imageSizeRequirements?.width || '',
    height: content.imageSizeRequirements?.height || '',
    aspectRatio: content.imageSizeRequirements?.aspectRatio || '',
    description: content.imageSizeRequirements?.description || ''
  });
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    setFormData({
      imageUrl: content.imageUrl || null,
      image: null
    });

    setImageSizeRequirements({
      width: content.imageSizeRequirements?.width || '',
      height: content.imageSizeRequirements?.height || '',
      aspectRatio: content.imageSizeRequirements?.aspectRatio || '',
      description: content.imageSizeRequirements?.description || ''
    });
  }, [content]);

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
      toast.error('Please select an image file (png, jpg, jpeg)');
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData({
        ...formData,
        imageUrl: reader.result,
        image: file
      });
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleImageSizeRequirementsChange = (e) => {
    const { name, value } = e.target;
    setImageSizeRequirements({
      ...imageSizeRequirements,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ formData, imageSizeRequirements });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Testimonial Background Image</h2>
        <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
          Choose an image to display behind the testimonials section on the homepage.
        </p>
        <div className="flex flex-col items-center p-3 sm:p-4 border border-dashed border-gray-300 rounded-md bg-gray-50">
          {formData.imageUrl ? (
            <div className="relative w-full max-w-md">
              <img 
                src={formData.imageUrl} 
                alt="Testimonial background preview image" 
                className="w-full object-cover rounded-md max-h-40 sm:max-h-52 mx-auto mb-3 sm:mb-4"
              />
              <button
                type="button"
                onClick={() => setFormData({ ...formData, imageUrl: null, image: null })}
                className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
              >
                <XMarkIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
              </button>
            </div>
          ) : (
            <div className="text-xs sm:text-sm text-gray-500 mb-3 sm:mb-4">No background image selected</div>
          )}
          
          <div className="flex flex-col items-center w-full mt-2 sm:mt-3">
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
            <button
              type="button"
              onClick={triggerFileInput}
              className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-200 rounded-md hover:bg-gray-300 transition-colors mb-3"
            >
              <ArrowUpTrayIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
              {formData.imageUrl ? 'Change Background Image' : 'Upload Background Image'}
            </button>
            
            {/* Display image size requirements if set */}
            {(imageSizeRequirements.width || imageSizeRequirements.height || imageSizeRequirements.aspectRatio || imageSizeRequirements.description) && (
              <div className="text-center text-xs text-gray-600 max-w-sm">
                <p className="font-medium text-gray-700 mb-1">Recommended Image Specifications:</p>
                {imageSizeRequirements.width && imageSizeRequirements.height && (
                  <p>Size: {imageSizeRequirements.width} x {imageSizeRequirements.height} pixels</p>
                )}
                {imageSizeRequirements.aspectRatio && (
                  <p>Aspect Ratio: {imageSizeRequirements.aspectRatio}</p>
                )}
                {imageSizeRequirements.description && (
                  <p className="italic">{imageSizeRequirements.description}</p>
                )}
              </div>
            )}
          </div>
        </div>
        <div className="mt-3 sm:mt-4">
          <p className="text-xs sm:text-sm text-gray-600">
            This image will be displayed behind the testimonials section. For best results, choose a darker image that allows white text to be easily readable.
          </p>
        </div>
      </div>

      {/* Image Size Requirements Section */}
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Image Size Requirements</h2>
        <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
          Set the recommended image dimensions for end users when uploading testimonial background images. Leave all fields empty to restore default banner dimensions.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label htmlFor="testimonial-width" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Recommended Width (px)
            </label>
            <input
              type="number"
              name="width"
              id="testimonial-width"
              value={imageSizeRequirements.width}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., 1920"
            />
            <p className="mt-1 text-xs text-gray-500">
              Recommended width in pixels for optimal display quality.
            </p>
          </div>
          
          <div>
            <label htmlFor="testimonial-height" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Recommended Height (px)
            </label>
            <input
              type="number"
              name="height"
              id="testimonial-height"
              value={imageSizeRequirements.height}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., 1080"
            />
            <p className="mt-1 text-xs text-gray-500">
              Recommended height in pixels for optimal display quality.
            </p>
          </div>
          
          <div>
            <label htmlFor="testimonial-aspectRatio" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Aspect Ratio
            </label>
            <input
              type="text"
              name="aspectRatio"
              id="testimonial-aspectRatio"
              value={imageSizeRequirements.aspectRatio}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., 16:9"
            />
            <p className="mt-1 text-xs text-gray-500">
              Recommended aspect ratio (e.g., 16:9, 4:3, 1:1).
            </p>
          </div>
          
          <div>
            <label htmlFor="testimonial-description" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Additional Notes
            </label>
            <input
              type="text"
              name="description"
              id="testimonial-description"
              value={imageSizeRequirements.description}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., For best resolution on all devices"
            />
            <p className="mt-1 text-xs text-gray-500">
              Additional guidance for users uploading images.
            </p>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isLoading ? (
            <>
              <span className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-t-2 border-b-2 border-white mr-1 sm:mr-2"></span>
              Saving...
            </>
          ) : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

// Feature Panels Section Component
const FeaturePanelsSection = ({ content, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    panel1: {
      imageUrl: content.panel1?.imageUrl || null,
      smallHeading: content.panel1?.smallHeading || 'No Commitment',
      mainHeading: content.panel1?.mainHeading || 'WINE IN TIME CLUB',
      linkText: content.panel1?.linkText || 'JOIN NOW',
      linkUrl: content.panel1?.linkUrl || '/contact'
    },
    panel2: {
      imageUrl: content.panel2?.imageUrl || null,
      smallHeading: content.panel2?.smallHeading || '',
      mainHeading: content.panel2?.mainHeading || 'LIQUOR ONLINE',
      linkText: content.panel2?.linkText || 'CONTACT US TODAY',
      linkUrl: content.panel2?.linkUrl || '/contact'
    },
    panel3: {
      imageUrl: content.panel3?.imageUrl || null,
      smallHeading: content.panel3?.smallHeading || 'Virtual',
      mainHeading: content.panel3?.mainHeading || 'TASTING & EVENTS',
      linkText: content.panel3?.linkText || 'LEARN MORE',
      linkUrl: content.panel3?.linkUrl || '/private-commercial'
    }
  });
  
  const fileInputRefs = {
    panel1: useRef(null),
    panel2: useRef(null),
    panel3: useRef(null)
  };

  useEffect(() => {
    setFormData({
      panel1: {
        imageUrl: content.panel1?.imageUrl || null,
        smallHeading: content.panel1?.smallHeading || 'No Commitment',
        mainHeading: content.panel1?.mainHeading || 'WINE IN TIME CLUB',
        linkText: content.panel1?.linkText || 'JOIN NOW',
        linkUrl: content.panel1?.linkUrl || '/contact'
      },
      panel2: {
        imageUrl: content.panel2?.imageUrl || null,
        smallHeading: content.panel2?.smallHeading || '',
        mainHeading: content.panel2?.mainHeading || 'LIQUOR ONLINE',
        linkText: content.panel2?.linkText || 'CONTACT US TODAY',
        linkUrl: content.panel2?.linkUrl || '/contact'
      },
      panel3: {
        imageUrl: content.panel3?.imageUrl || null,
        smallHeading: content.panel3?.smallHeading || 'Virtual',
        mainHeading: content.panel3?.mainHeading || 'TASTING & EVENTS',
        linkText: content.panel3?.linkText || 'LEARN MORE',
        linkUrl: content.panel3?.linkUrl || '/private-commercial'
      }
    });
  }, [content]);

  const handleChange = (e, panel, field) => {
    setFormData({
      ...formData,
      [panel]: {
        ...formData[panel],
        [field]: e.target.value
      }
    });
  };

  const handleFileChange = (e, panel) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.match('image.*')) {
      toast.error('Please select an image file (png, jpg, jpeg)');
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData({
        ...formData,
        [panel]: {
          ...formData[panel],
          imageUrl: reader.result,
          image: file
        }
      });
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = (panel) => {
    fileInputRefs[panel].current.click();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // For feature panels, we need to handle panel images differently
    // Create a copy of the form data
    const panelsData = { ...formData };
    
    // Check for file uploads in each panel
    const panel1Image = formData.panel1.image instanceof File ? formData.panel1.image : null;
    const panel2Image = formData.panel2.image instanceof File ? formData.panel2.image : null;
    const panel3Image = formData.panel3.image instanceof File ? formData.panel3.image : null;
    
    // Remove image File objects from the data
    if (panelsData.panel1) {
      delete panelsData.panel1.image;
    }
    if (panelsData.panel2) {
      delete panelsData.panel2.image;
    }
    if (panelsData.panel3) {
      delete panelsData.panel3.image;
    }
    
    // Create customized data for the feature panels section
    const customizedData = {
      ...panelsData,
      panel1Image,
      panel2Image,
      panel3Image
    };
    
    onSubmit(customizedData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Feature Panels</h2>
        <div className="grid grid-cols-1 gap-6 sm:gap-8">
          {/* Panel 1 */}
          <div className="border rounded-lg p-3 sm:p-4">
            <h3 className="font-medium text-base sm:text-lg mb-3 sm:mb-4">Panel 1</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label htmlFor="panel1.smallHeading" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Small Heading
                </label>
                <input
                  type="text"
                  value={formData.panel1.smallHeading}
                  onChange={(e) => handleChange(e, 'panel1', 'smallHeading')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel1.mainHeading" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Main Heading
                </label>
                <input
                  type="text"
                  value={formData.panel1.mainHeading}
                  onChange={(e) => handleChange(e, 'panel1', 'mainHeading')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel1.linkText" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Link Text
                </label>
                <input
                  type="text"
                  value={formData.panel1.linkText}
                  onChange={(e) => handleChange(e, 'panel1', 'linkText')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel1.linkUrl" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Link URL
                </label>
                <input
                  type="text"
                  value={formData.panel1.linkUrl}
                  onChange={(e) => handleChange(e, 'panel1', 'linkUrl')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
            </div>
            
            <div className="mt-3 sm:mt-4">
              <label htmlFor="panel1.imageUrl" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                Panel 1 Image
              </label>
              <input
                type="file"
                ref={fileInputRefs.panel1}
                onChange={(e) => handleFileChange(e, 'panel1')}
                accept="image/*"
                className="hidden"
              />
              <div className="flex flex-col items-center p-3 sm:p-4 border border-dashed border-gray-300 rounded-md bg-gray-50">
                {formData.panel1.imageUrl ? (
                  <div className="relative">
                    <img 
                      src={formData.panel1.imageUrl} 
                      alt="Feature panel 1 preview image" 
                      className="h-12 sm:h-16 object-contain mx-auto mb-3 sm:mb-4"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFormData({
                          ...formData,
                          panel1: { ...formData.panel1, imageUrl: null, image: null } }
                        );
                      }}
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                    >
                      <XMarkIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-500 mb-4">No image selected</div>
                )}
                
                <div className="flex items-center justify-center w-full">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      triggerFileInput('panel1');
                    }}
                    className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                  >
                    <ArrowUpTrayIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                    {formData.panel1.imageUrl ? 'Change Image' : 'Upload Image'}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Panel 2 */}
          <div className="border rounded-lg p-3 sm:p-4">
            <h3 className="font-medium text-base sm:text-lg mb-3 sm:mb-4">Panel 2</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label htmlFor="panel2.smallHeading" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Small Heading (Optional)
                </label>
                <input
                  type="text"
                  value={formData.panel2.smallHeading}
                  onChange={(e) => handleChange(e, 'panel2', 'smallHeading')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel2.mainHeading" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Main Heading
                </label>
                <input
                  type="text"
                  value={formData.panel2.mainHeading}
                  onChange={(e) => handleChange(e, 'panel2', 'mainHeading')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel2.linkText" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Link Text
                </label>
                <input
                  type="text"
                  value={formData.panel2.linkText}
                  onChange={(e) => handleChange(e, 'panel2', 'linkText')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel2.linkUrl" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Link URL
                </label>
                <input
                  type="text"
                  value={formData.panel2.linkUrl}
                  onChange={(e) => handleChange(e, 'panel2', 'linkUrl')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
            </div>
            
            <div className="mt-3 sm:mt-4">
              <label htmlFor="panel2.imageUrl" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                Panel 2 Image
              </label>
              <input
                type="file"
                ref={fileInputRefs.panel2}
                onChange={(e) => handleFileChange(e, 'panel2')}
                accept="image/*"
                className="hidden"
              />
              <div className="flex flex-col items-center p-3 sm:p-4 border border-dashed border-gray-300 rounded-md bg-gray-50">
                {formData.panel2.imageUrl ? (
                  <div className="relative">
                    <img 
                      src={formData.panel2.imageUrl} 
                      alt="Feature panel 2 preview image" 
                      className="h-12 sm:h-16 object-contain mx-auto mb-3 sm:mb-4"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFormData({
                          ...formData,
                          panel2: { ...formData.panel2, imageUrl: null, image: null } }
                        );
                      }}
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                    >
                      <XMarkIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-500 mb-4">No image selected</div>
                )}
                
                <div className="flex items-center justify-center w-full">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      triggerFileInput('panel2');
                    }}
                    className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                  >
                    <ArrowUpTrayIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                    {formData.panel2.imageUrl ? 'Change Image' : 'Upload Image'}
                  </button>
                </div>
              </div>
            </div>
          </div>
          
          {/* Panel 3 */}
          <div className="border rounded-lg p-3 sm:p-4">
            <h3 className="font-medium text-base sm:text-lg mb-3 sm:mb-4">Panel 3</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <label htmlFor="panel3.smallHeading" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Small Heading
                </label>
                <input
                  type="text"
                  value={formData.panel3.smallHeading}
                  onChange={(e) => handleChange(e, 'panel3', 'smallHeading')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel3.mainHeading" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Main Heading
                </label>
                <input
                  type="text"
                  value={formData.panel3.mainHeading}
                  onChange={(e) => handleChange(e, 'panel3', 'mainHeading')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel3.linkText" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Link Text
                </label>
                <input
                  type="text"
                  value={formData.panel3.linkText}
                  onChange={(e) => handleChange(e, 'panel3', 'linkText')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              <div>
                <label htmlFor="panel3.linkUrl" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                  Link URL
                </label>
                <input
                  type="text"
                  value={formData.panel3.linkUrl}
                  onChange={(e) => handleChange(e, 'panel3', 'linkUrl')}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
            </div>
            
            <div className="mt-3 sm:mt-4">
              <label htmlFor="panel3.imageUrl" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                Panel 3 Image
              </label>
              <input
                type="file"
                ref={fileInputRefs.panel3}
                onChange={(e) => handleFileChange(e, 'panel3')}
                accept="image/*"
                className="hidden"
              />
              <div className="flex flex-col items-center p-3 sm:p-4 border border-dashed border-gray-300 rounded-md bg-gray-50">
                {formData.panel3.imageUrl ? (
                  <div className="relative">
                    <img 
                      src={formData.panel3.imageUrl} 
                      alt="Feature panel 3 preview image" 
                      className="h-12 sm:h-16 object-contain mx-auto mb-3 sm:mb-4"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        setFormData({
                          ...formData,
                          panel3: { ...formData.panel3, imageUrl: null, image: null } }
                        );
                      }}
                      className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                    >
                      <XMarkIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                    </button>
                  </div>
                ) : (
                  <div className="text-gray-500 mb-4">No image selected</div>
                )}
                
                <div className="flex items-center justify-center w-full">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      triggerFileInput('panel3');
                    }}
                    className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                  >
                    <ArrowUpTrayIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                    {formData.panel3.imageUrl ? 'Change Image' : 'Upload Image'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isLoading ? (
            <>
              <span className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-t-2 border-b-2 border-white mr-1 sm:mr-2"></span>
              Saving...
            </>
          ) : 'Save Changes'}
        </button>
      </div>
    </form>
  );
};

// Newsletter Section Component
const NewsletterSection = ({ content, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    heading: content.heading || 'Sign up for our newsletter',
    subheading: content.subheading || 'Keep updated with the latest and greatest from Liquor Online Ltd.'
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="border-b border-gray-200 pb-6">
        <h2 className="text-lg font-medium text-gray-800 font-serif mb-4">Newsletter</h2>
        <div className="grid grid-cols-1 gap-6">
          <div>
            <label htmlFor="heading" className="block text-sm font-medium text-gray-700 font-serif mb-1">
              Heading
            </label>
            <input
              type="text"
              name="heading"
              id="heading"
              value={formData.heading}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
            />
          </div>
          <div>
            <label htmlFor="subheading" className="block text-sm font-medium text-gray-700 font-serif mb-1">
              Subheading
            </label>
            <input
              type="text"
              name="subheading"
              id="subheading"
              value={formData.subheading}
              onChange={handleChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] sm:text-sm"
            />
          </div>
        </div>
      </div>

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
  );
};

// Email Logo Section Component
const EmailLogoSection = ({ content, onSubmit, isLoading }) => {
  const [formData, setFormData] = useState({
    imageUrl: content.imageUrl || null,
    alt: content.alt || 'Email Logo',
    width: content.width || 150,
    height: content.height || 60,
    image: null
  });
  
  const fileInputRef = useRef(null);

  useEffect(() => {
    setFormData({
      imageUrl: content.imageUrl || null,
      alt: content.alt || 'Email Logo',
      width: content.width || 150,
      height: content.height || 60,
      image: null
    });
  }, [content]);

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
      toast.error('Please select an image file (png, jpg, jpeg)');
      return;
    }

    // Check file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size should be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setFormData({
        ...formData,
        imageUrl: reader.result,
        image: file
      });
    };
    reader.readAsDataURL(file);
  };

  const triggerFileInput = () => {
    fileInputRef.current.click();
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const imageSizeRequirements = {
      width: 150,
      height: 60,
      aspectRatio: '2.5:1',
      description: 'Logo that will be displayed in all email communications. Recommended size: 150x60px for optimal display across email clients.'
    };
    
    onSubmit({
      formData,
      imageSizeRequirements
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Email Logo</h2>
        <p className="text-xs sm:text-sm text-gray-600 font-serif mb-4">
          Upload a logo that will be displayed in all email communications sent from your website. 
          This logo will appear at the top of order confirmations, password reset emails, and other automated emails.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
        {/* Logo Upload */}
        <div>
          <label className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-2">
            Email Logo Image
          </label>
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/*"
            className="hidden"
          />
          <div className="flex flex-col items-center p-3 sm:p-4 border border-dashed border-gray-300 rounded-md bg-gray-50">
            {formData.imageUrl ? (
              <div className="relative">
                <img 
                  src={formData.imageUrl} 
                  alt="Email logo preview" 
                  className="h-12 sm:h-16 object-contain mx-auto mb-3 sm:mb-4"
                  style={{ maxWidth: '150px', maxHeight: '60px' }}
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    setFormData({
                      ...formData,
                      imageUrl: null,
                      image: null
                    });
                  }}
                  className="absolute -top-2 -right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                >
                  <XMarkIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-500" />
                </button>
              </div>
            ) : (
              <div className="text-center">
                <ArrowUpTrayIcon className="h-8 w-8 sm:h-12 sm:w-12 text-gray-400 mx-auto mb-2 sm:mb-4" />
                <div className="text-xs sm:text-sm text-gray-500 mb-2">No logo selected</div>
                <div className="text-xs text-gray-400">Recommended: 150x60px</div>
              </div>
            )}
            
            <div className="flex items-center justify-center w-full mt-3">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  triggerFileInput();
                }}
                className="flex items-center px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
              >
                <ArrowUpTrayIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1 sm:mr-2" />
                {formData.imageUrl ? 'Change Logo' : 'Upload Logo'}
              </button>
            </div>
          </div>
        </div>

        {/* Logo Settings */}
        <div className="space-y-4">
          <div>
            <label htmlFor="alt" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
              Alt Text
            </label>
            <input
              type="text"
              name="alt"
              id="alt"
              value={formData.alt}
              onChange={handleChange}
              placeholder="Email Logo"
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
            />
            <p className="text-xs text-gray-500 mt-1">Descriptive text for accessibility and when images don't load</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="width" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                Width (px)
              </label>
              <input
                type="number"
                name="width"
                id="width"
                value={formData.width}
                onChange={handleChange}
                min="50"
                max="300"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
              />
            </div>
            <div>
              <label htmlFor="height" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif mb-1">
                Height (px)
              </label>
              <input
                type="number"
                name="height"
                id="height"
                value={formData.height}
                onChange={handleChange}
                min="30"
                max="150"
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="bg-blue-50 border-l-4 border-blue-400 p-3 sm:p-4 rounded-md">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-xs sm:text-sm font-medium text-blue-800">Email Logo Recommendations</h3>
            <div className="mt-2 text-xs sm:text-sm text-blue-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Use PNG format for best quality with transparency</li>
                <li>Recommended size: 150x60px (2.5:1 aspect ratio)</li>
                <li>Keep file size under 2MB for fast loading</li>
                <li>Use high contrast colors for better visibility</li>
                <li>Test how it looks on both light and dark backgrounds</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isLoading ? (
            <>
              <span className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-t-2 border-b-2 border-white mr-1 sm:mr-2"></span>
              Saving...
            </>
          ) : 'Save Email Logo'}
        </button>
      </div>
    </form>
  );
};

// Product Image Settings Section Component
const ProductImageSection = ({ content, onSubmit, isLoading }) => {
  const [imageSizeRequirements, setImageSizeRequirements] = useState({
    width: content.imageSizeRequirements?.width || '',
    height: content.imageSizeRequirements?.height || '',
    aspectRatio: content.imageSizeRequirements?.aspectRatio || '',
    description: content.imageSizeRequirements?.description || ''
  });

  useEffect(() => {
    setImageSizeRequirements({
      width: content.imageSizeRequirements?.width || '',
      height: content.imageSizeRequirements?.height || '',
      aspectRatio: content.imageSizeRequirements?.aspectRatio || '',
      description: content.imageSizeRequirements?.description || ''
    });
  }, [content]);

  const handleImageSizeRequirementsChange = (e) => {
    const { name, value } = e.target;
    setImageSizeRequirements({
      ...imageSizeRequirements,
      [name]: value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ 
      formData: { title: content.title || 'Product Image Display Settings' }, 
      imageSizeRequirements 
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Product Image Display Settings</h2>
        <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
          Configure the recommended image dimensions and aspect ratio for product images. These settings will help ensure consistent and optimal display of product images across your website.
        </p>
        <div className="bg-blue-50 border-l-4 border-blue-400 p-3 sm:p-4 rounded-md">
          <div className="flex">
            <div className="ml-3">
              <h3 className="text-xs sm:text-sm font-medium text-blue-800">How Product Image Settings Work</h3>
              <div className="mt-2 text-xs sm:text-sm text-blue-700">
                <ul className="list-disc list-inside space-y-1">
                  <li>These settings define the optimal dimensions for product images</li>
                  <li>They help maintain consistent image quality and layout across your site</li>
                  <li>Users uploading products will see these recommendations</li>
                  <li>Images will be automatically resized to fit within these constraints while maintaining aspect ratio</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Size Requirements Section */}
      <div className="border-b border-gray-200 pb-4 sm:pb-6">
        <h2 className="text-base sm:text-lg font-medium text-gray-800 font-serif mb-3 sm:mb-4">Image Size Requirements</h2>
        <p className="text-xs sm:text-sm text-gray-600 mb-3 sm:mb-4">
          Set the recommended image dimensions for product images. These settings will be used to guide image uploads and ensure optimal display quality across all devices.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <div>
            <label htmlFor="product-width" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Recommended Width (px)
            </label>
            <input
              type="number"
              name="width"
              id="product-width"
              value={imageSizeRequirements.width}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., 800"
            />
            <p className="mt-1 text-xs text-gray-500">
              Recommended width in pixels for optimal display quality.
            </p>
          </div>
          
          <div>
            <label htmlFor="product-height" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Recommended Height (px)
            </label>
            <input
              type="number"
              name="height"
              id="product-height"
              value={imageSizeRequirements.height}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., 800"
            />
            <p className="mt-1 text-xs text-gray-500">
              Recommended height in pixels for optimal display quality.
            </p>
          </div>
          
          <div>
            <label htmlFor="product-aspectRatio" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Aspect Ratio
            </label>
            <input
              type="text"
              name="aspectRatio"
              id="product-aspectRatio"
              value={imageSizeRequirements.aspectRatio}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., 1:1, 4:3, 16:9"
            />
            <p className="mt-1 text-xs text-gray-500">
              Recommended aspect ratio (e.g., 1:1 for square, 4:3, 16:9).
            </p>
          </div>
          
          <div>
            <label htmlFor="product-description" className="block text-xs sm:text-sm font-medium text-gray-700 font-serif">
              Additional Notes
            </label>
            <input
              type="text"
              name="description"
              id="product-description"
              value={imageSizeRequirements.description}
              onChange={handleImageSizeRequirementsChange}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-1.5 sm:py-2 px-2 sm:px-3 focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] text-xs sm:text-sm"
              placeholder="e.g., For best quality and consistent display"
            />
            <p className="mt-1 text-xs text-gray-500">
              Additional guidance for users uploading product images.
            </p>
          </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-gray-50 border border-gray-200 rounded-md p-4 sm:p-6">
        <h3 className="text-sm sm:text-base font-medium text-gray-800 mb-3 sm:mb-4">Current Settings Preview</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-xs sm:text-sm font-medium text-gray-600">Width:</span>
              <span className="text-xs sm:text-sm text-gray-800">{imageSizeRequirements.width || 'Not set'} px</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs sm:text-sm font-medium text-gray-600">Height:</span>
              <span className="text-xs sm:text-sm text-gray-800">{imageSizeRequirements.height || 'Not set'} px</span>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span className="text-xs sm:text-sm font-medium text-gray-600">Aspect Ratio:</span>
              <span className="text-xs sm:text-sm text-gray-800">{imageSizeRequirements.aspectRatio || 'Not set'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-xs sm:text-sm font-medium text-gray-600">File Size:</span>
              <span className="text-xs sm:text-sm text-gray-800">Max 2MB (automatic)</span>
            </div>
          </div>
        </div>
        {imageSizeRequirements.description && (
          <div className="mt-3 p-2 bg-white rounded border border-gray-200">
            <p className="text-xs sm:text-sm text-gray-600 italic">"{imageSizeRequirements.description}"</p>
          </div>
        )}
      </div>

      {/* Product Image Best Practices */}
      <div className="bg-green-50 border-l-4 border-green-400 p-3 sm:p-4 rounded-md">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-xs sm:text-sm font-medium text-green-800">Product Image Best Practices</h3>
            <div className="mt-2 text-xs sm:text-sm text-green-700">
              <ul className="list-disc list-inside space-y-1">
                <li>Use square images (1:1 aspect ratio) for consistent product grid display</li>
                <li>Minimum recommended size: 800x800px for crisp display on all devices</li>
                <li>Use white or transparent backgrounds for product focus</li>
                <li>Ensure good lighting and high contrast for product details</li>
                <li>Keep file sizes under 2MB for fast loading</li>
                <li>Use consistent styling across all product images</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={isLoading}
          className="px-3 sm:px-4 py-1.5 sm:py-2 text-xs sm:text-sm bg-[#b12a2a] hover:bg-[#c0a483] text-white rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
        >
          {isLoading ? (
            <>
              <span className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 border-t-2 border-b-2 border-white mr-1 sm:mr-2"></span>
              Saving...
            </>
          ) : 'Save Product Image Settings'}
        </button>
      </div>
    </form>
  );
};

export default ContentManager; 