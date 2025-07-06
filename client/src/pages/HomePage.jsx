import { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay, EffectFade } from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import { ArrowRightIcon, StarIcon } from '@heroicons/react/24/solid';
import { TruckIcon, ShieldCheckIcon, GiftIcon } from '@heroicons/react/24/outline';
import { FaQuoteLeft, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { getFilters } from '../data/productLoader';
import { useProducts } from '../context/ProductContext';
import AnimatedSection from '../components/home/AnimatedSection';
import ProductCard from '../components/product/ProductCard';
import OptimizedImage from '../components/common/OptimizedImage';
import axios from 'axios';
import BrandShowcase from '../components/home/BrandShowcase';
import Turnstile from '../components/common/Turnstile';
import SEOHead from '../components/common/SEOHead';

// Remove direct imports and replace with constants for public image paths
// This greatly improves load time by avoiding webpack processing
const PUBLIC_IMG_PATH = '/images';

// Define image paths using public folder paths
const bottleImage = `${PUBLIC_IMG_PATH}/opus-1.png`;
const opus = `${PUBLIC_IMG_PATH}/opus.png`;
const louisxllBottle = `${PUBLIC_IMG_PATH}/louisxlll-1455T.png`;
const leChemin = `${PUBLIC_IMG_PATH}/LeChemin1455.png`;
const scotchBottle = `${PUBLIC_IMG_PATH}/scotch455.png`;
const dodhombBottle = `${PUBLIC_IMG_PATH}/dodhomb455T.png`;
const vintageCollectionsBanner = `${PUBLIC_IMG_PATH}/banner1.jpg`;
const winesBanner = `${PUBLIC_IMG_PATH}/banner2.jpg`;
const redWineImg = `${PUBLIC_IMG_PATH}/redwine.jpg`;
const cognacImg = `${PUBLIC_IMG_PATH}/cognac.jpg`;
const tequilaImg = `${PUBLIC_IMG_PATH}/tequila.jpg`;
const rumImg = `${PUBLIC_IMG_PATH}/rum.jpg`;
const beerImg = `${PUBLIC_IMG_PATH}/beercat1.jpg`;
const promoBanner = `${PUBLIC_IMG_PATH}/banner11.jpg`;
const banner12 = `${PUBLIC_IMG_PATH}/banner12.jpg`;
const banner13 = `${PUBLIC_IMG_PATH}/banner13.jpg`;
const banner14 = `${PUBLIC_IMG_PATH}/banner14.jpg`;
const banner15 = `${PUBLIC_IMG_PATH}/banner15.jpg`;
const testimonyDF = `${PUBLIC_IMG_PATH}/DF.jpg`;
const testimonyLK = `${PUBLIC_IMG_PATH}/LK.jpg`;
const testimonyFS = `${PUBLIC_IMG_PATH}/FS.jpg`;
const testimonyTH = `${PUBLIC_IMG_PATH}/TH.jpg`;
const imgTitle = `${PUBLIC_IMG_PATH}/img-title.png`;

// Brand logos using public folder paths
const krakenLogo = `${PUBLIC_IMG_PATH}/kracken250x92u.jpg`;
const crownRoyalLogo = `${PUBLIC_IMG_PATH}/crownroyal250x92u.jpg`;
const bushmillsLogo = `${PUBLIC_IMG_PATH}/bushmills250x92u.jpg`;
const glenfiddichLogo = `${PUBLIC_IMG_PATH}/glenfiddich250x92u.jpg`;
const budweiserLogo = `${PUBLIC_IMG_PATH}/bud250x92u.jpg`;
const stellaLogo = `${PUBLIC_IMG_PATH}/stella250x92u.jpg`;
const jackDanielsLogo = `${PUBLIC_IMG_PATH}/jackdaniels250x92u.jpg`;
const macallanLogo = `${PUBLIC_IMG_PATH}/macallun250x92u.jpg`;
const coronaLogo = `${PUBLIC_IMG_PATH}/corona250x92u.jpg`;
const bacardiLogo = `${PUBLIC_IMG_PATH}/Bacardi250x92u.jpg`;
const hennesyLogo = `${PUBLIC_IMG_PATH}/heineken250x92u.jpg`;

// Background slide images using public folder paths
const slide1 = `${PUBLIC_IMG_PATH}/Slide1.jpg`;
const slide2 = `${PUBLIC_IMG_PATH}/Slide2697f.jpg`;
const slide3 = `${PUBLIC_IMG_PATH}/slide3697f.jpg`;
const slide4 = `${PUBLIC_IMG_PATH}/slide4697.jpg`;
const slide5 = `${PUBLIC_IMG_PATH}/slide5697.jpg`;

const HomePage = () => {
  const { products, loading: productsLoading } = useProducts();
  const [categories, setCategories] = useState([]);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [specialDeals, setSpecialDeals] = useState(null);
  const [testimonialBackground, setTestimonialBackground] = useState(null);
  const [featurePanels, setFeaturePanels] = useState(null);
  const [newsletterContent, setNewsletterContent] = useState(null);
  
  // Add state for popular categories
  const [popularCategories, setPopularCategories] = useState([]);
  const [popularCategoriesLoading, setPopularCategoriesLoading] = useState(true);
  const popularCategoriesLoadedRef = useRef(false);

  // Add state for client testimonials
  const [clientTestimonials, setClientTestimonials] = useState([]);
  const [clientTestimonialsLoading, setClientTestimonialsLoading] = useState(true);
  const clientTestimonialsLoadedRef = useRef(false);

  // Add state for brands
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [allCategories, setAllCategories] = useState([]);
  const [featuredCategories, setFeaturedCategories] = useState([]);
  const [isAtTop, setIsAtTop] = useState(false);
  const [testimonials, setTestimonials] = useState([]);
  const [testimonialsLoading, setTestimonialsLoading] = useState(true);
  const testimonialsLoadedRef = useRef(false);

  // Add state for newsletter email and submission
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState({ type: '', message: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Add state for recommendation image settings
  const [recommendationImageSettings, setRecommendationImageSettings] = useState({
    width: null,
    height: null,
    aspectRatio: null,
    description: null
  });
  
  // Add state for trending image settings
  const [trendingImageSettings, setTrendingImageSettings] = useState({
    width: null,
    height: null,
    aspectRatio: null,
    description: null
  });
  
  // Add Turnstile state
  const [showTurnstile, setShowTurnstile] = useState(true);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileError, setTurnstileError] = useState('');

  // Fetch recommendation image settings
  useEffect(() => {
    const fetchRecommendationImageSettings = async () => {
      try {
        const response = await fetch('/api/recommendation-image-settings');
        if (response.ok) {
          const data = await response.json();
          setRecommendationImageSettings(data);
        }
      } catch (error) {
        console.error('Error fetching recommendation image settings:', error);
      }
    };

    fetchRecommendationImageSettings();
  }, []);

  // Fetch trending image settings
  useEffect(() => {
    const fetchTrendingImageSettings = async () => {
      try {
        const response = await fetch('/api/trending-image-settings');
        if (response.ok) {
          const data = await response.json();
          setTrendingImageSettings(data);
        }
      } catch (error) {
        console.error('Error fetching trending image settings:', error);
      }
    };

    fetchTrendingImageSettings();
  }, []);

  // Load filters when products are available
  useEffect(() => {
    const initFilters = async () => {
      try {
        const { categories: cats } = await getFilters();
        
        // Only set categories, not brands
        setCategories(cats);
      } catch (error) {
        console.error('Error initializing filters:', error);
      }
    };

    if (products.length > 0) {
      initFilters();
    }
  }, [products]);

  // Fetch popular categories from API
  useEffect(() => {
    // Skip fetching if we've already loaded the popular categories
    if (popularCategoriesLoadedRef.current) return;

    const fetchPopularCategories = async () => {
      try {
        setPopularCategoriesLoading(true);
        
        const response = await fetch('/api/popular-categories');
        
        if (response.ok) {
          const data = await response.json();
          
          // Check if we have data
          if (data && data.length > 0) {
            // Filter only active categories and sort by order
            const activeCategories = data
              .filter(category => category.active)
              .sort((a, b) => a.order - b.order);
            
            setPopularCategories(activeCategories);
          } else {
            // Use fallback if no data
            console.log('No popular categories found, using fallbacks');
            setPopularCategories([]);
          }
        } else {
          console.error('Failed to fetch popular categories');
          setPopularCategories([]);
        }
      } catch (error) {
        console.error('Error fetching popular categories:', error);
        setPopularCategories([]);
      } finally {
        setPopularCategoriesLoading(false);
        popularCategoriesLoadedRef.current = true; // Mark as loaded
      }
    };

    fetchPopularCategories();
  }, []);

  // Fetch client testimonials from API
  useEffect(() => {
    // Skip fetching if we've already loaded the client testimonials
    if (clientTestimonialsLoadedRef.current) return;

    const fetchClientTestimonials = async () => {
      try {
        setClientTestimonialsLoading(true);
        
        const response = await fetch('/api/client-testimonials');
        
        if (response.ok) {
          const data = await response.json();
          
          // Check if we have data
          if (data && data.length > 0) {
            // Filter only active testimonials and sort by order
            const activeTestimonials = data
              .filter(testimonial => testimonial.active)
              .sort((a, b) => a.order - b.order);
            
            setClientTestimonials(activeTestimonials);
          } else {
            // Use fallback if no data
            console.log('No client testimonials found, using fallbacks');
            setClientTestimonials([]);
          }
        } else {
          console.error('Failed to fetch client testimonials');
          setClientTestimonials([]);
        }
      } catch (error) {
        console.error('Error fetching client testimonials:', error);
        setClientTestimonials([]);
      } finally {
        setClientTestimonialsLoading(false);
        clientTestimonialsLoadedRef.current = true; // Mark as loaded
      }
    };

    fetchClientTestimonials();
  }, []);

  // Fetch testimonials on mount
  useEffect(() => {
    if (!testimonialsLoadedRef.current) {
      setTestimonialsLoading(true);
      axios
        .get('/api/client-testimonials/active')
        .then((response) => {
          const sortedTestimonials = response.data.sort((a, b) => a.order - b.order);
          setTestimonials(sortedTestimonials);
          testimonialsLoadedRef.current = true;
        })
        .catch((error) => {
          console.error('Error fetching testimonials:', error);
        })
        .finally(() => {
          setTestimonialsLoading(false);
        });
    }
  }, []);

  useEffect(() => {
    document.title = 'Liquor Online - Best Online Liquor Store in Canada';
  }, []);

  // Add state to track the active slide and animation state
  const [activeIndex, setActiveIndex] = useState(0);
  const [slideChanged, setSlideChanged] = useState(false);

  // Function to determine background transition effect
  const getBackgroundTransition = (effect, isActive) => {
    if (isActive) {
      return 'opacity-100';
    } else {
      return 'opacity-0';
    }
  };

  // Get featured products for different sections using the products from context
  const featuredProducts = products.filter(product => product.isFeatured || product.featured === 'true').slice(0, 5);
  const recentProducts = products.slice(0, 5);
  const specialProducts = products.filter(product => product.isSpecial || product.isSpecial === 'true').slice(0, 5);
  // Use isTrending field first, but fall back to isHot if needed to ensure we have trending products
  const trendingProducts = products.filter(product => product.isTrending || product.isTrending === 'true');
  const recommendedProducts = products.filter(product => product.isRecommended || product.isRecommended === 'true');
  console.log("recommendedProducts", recommendedProducts);
  const champagnes = products.filter(product => 
    (product.category?.toLowerCase() === 'wine' || product['tax:product_cat']?.toLowerCase() === 'wine') && 
    (product.type?.toLowerCase() === 'champagne' || product['tax:product_type']?.toLowerCase() === 'champagne')
  ).slice(0, 5);

  const [liquorCategories, setLiquorCategories] = useState([]);
  const [carouselLoading, setCarouselLoading] = useState(true);
  const carouselLoadedRef = useRef(false);

  useEffect(() => {
    // Skip fetching if we've already loaded the carousel
    if (carouselLoadedRef.current) return;

    const fetchTestimonials = async () => {
      try {
        setCarouselLoading(true);
        
        // Add a minimum loading time to prevent flashing
        const fetchStart = Date.now();
        const response = await fetch('/api/testimonials');
        
        if (response.ok) {
          const data = await response.json();
          
          // Check if we have data
          if (data && data.length > 0) {
            // Map the database testimonials to the format expected by the component
            const mappedTestimonials = data
              .filter(item => item.active) // Only use active testimonials
              .sort((a, b) => a.order - b.order) // Sort by order
              .map(item => ({
                id: item._id, // Add ID to ensure unique keys
                title: item.title,
                image: item.bottleImage,
                backgroundImage: item.backgroundImage,
                transitionEffect: item.transitionEffect || 'fade',
                products: item.title.toLowerCase() === 'champagnes' ? champagnes : []
              }));
            
            if (mappedTestimonials.length > 0) {
              setLiquorCategories(mappedTestimonials);
            } else {
              setDefaultTestimonials();
            }
          } else {
            setDefaultTestimonials();
          }
        } else {
          console.error('Failed to fetch testimonials');
          setDefaultTestimonials();
        }
        
        // Ensure minimum loading time of 500ms to prevent flashing
        const loadingTime = Date.now() - fetchStart;
        if (loadingTime < 500) {
          await new Promise(resolve => setTimeout(resolve, 500 - loadingTime));
        }
      } catch (error) {
        console.error('Error fetching testimonials:', error);
        setDefaultTestimonials();
      } finally {
        setCarouselLoading(false);
        carouselLoadedRef.current = true; // Mark as loaded
      }
    };
    
    const setDefaultTestimonials = () => {
      console.log('Setting default testimonials');
      setLiquorCategories([
        { 
          id: 'default-1',
      title: 'Wines', 
      image: opus,
      backgroundImage: slide1,
      transitionEffect: 'fade',
      products: champagnes
    },
    { 
          id: 'default-2',
      title: 'Scotch', 
      image: scotchBottle,
      backgroundImage: slide2,
          transitionEffect: 'slide-left'
    },
    { 
      id: 'default-4',
  title: 'Champagnes', 
  image: leChemin,
  backgroundImage: slide4,
      transitionEffect: 'fade'
},
    { 
          id: 'default-3',
      title: 'Cognac', 
      image: louisxllBottle,
      backgroundImage: slide3,
          transitionEffect: 'fade'
    },
   
    { 
          id: 'default-5',
      title: 'Spirits', 
      image: dodhombBottle,
      backgroundImage: slide5,
          transitionEffect: 'fade'
    }
      ]);
    };
    
    fetchTestimonials();
  }, [champagnes]); // Only run once when component mounts or champagnes changes

  // State for customizations from the database
  const [customizations, setCustomizations] = useState({
    vintage_collections: {
    tagline: 'NEW ARRIVALS',
    title: 'Vintage Collections',
    buttonText: 'Shop now',
    buttonLink: '/shop?collection=vintage',
      imageUrl: vintageCollectionsBanner,
    },
    fine_wines: {
      tagline: 'SPECIAL SELECTION',
      title: 'Fine Red & White Wines',
      buttonText: 'Shop now',
      buttonLink: '/shop?category=wine',
      imageUrl: winesBanner,
    },
    logo: {
      title: 'LIQUOR ONLINE',
      subtitle: 'Premium Liquor Store',
      imageUrl: null
    },
    header: {
      leftContent: 'GROW YOUR SALES ONLINE! START SELLING LIQUOR ON YOUR OWN WEBSITE TODAY',
      rightContent: 'PRICES AND OTHER OPTIONS ARE AVAILABLE AT LIQUORONLINE.CA/PRICING'
    }
  });

  // Load customizations from the database
  useEffect(() => {
    const fetchCustomizations = async () => {
      try {
        const response = await fetch('/api/customizations');
        
        if (response.ok) {
          const data = await response.json();
          
          // Create a customizations object from the response
          const customizationsObj = {};
          data.forEach(item => {
            customizationsObj[item.section] = item.content;
          });
          
          // Update the state with database values, keeping defaults for missing ones
          setCustomizations(prev => ({
            vintage_collections: {
              ...prev.vintage_collections,
              ...customizationsObj.vintage_collections
            },
            fine_wines: {
              ...prev.fine_wines,
              ...customizationsObj.fine_wines
            },
            logo: {
              ...prev.logo,
              ...customizationsObj.logo
            },
            header: {
              ...prev.header,
              ...customizationsObj.header
            }
          }));
        }
      } catch (error) {
        console.error('Error fetching customizations:', error);
      }
    };
    
    fetchCustomizations();
  }, []);

  // Add a new useEffect to fetch the special deal customization
  useEffect(() => {
    const fetchSpecialDealContent = async () => {
      try {
        const response = await fetch('/api/customizations/special_deal');
        if (response.ok) {
          const data = await response.json();
          // Include image size requirements in the content
          const contentWithSizeRequirements = {
            ...data.content,
            imageSizeRequirements: data.imageSizeRequirements || data.content.imageSizeRequirements
          };
          setSpecialDeals(contentWithSizeRequirements);
        }
      } catch (error) {
        console.error('Error fetching special deal content:', error);
      }
    };
    
    fetchSpecialDealContent();
  }, []);

  // Add a new useEffect to fetch the testimonial background customization
  useEffect(() => {
    const fetchTestimonialBgContent = async () => {
      try {
        const response = await fetch('/api/customizations/testimonial_background');
        if (response.ok) {
          const data = await response.json();
          // Include image size requirements in the content
          const contentWithSizeRequirements = {
            ...data.content,
            imageSizeRequirements: data.imageSizeRequirements || data.content.imageSizeRequirements
          };
          setTestimonialBackground(contentWithSizeRequirements);
        }
      } catch (error) {
        console.error('Error fetching testimonial background content:', error);
      }
    };
    
    fetchTestimonialBgContent();
  }, []);

  // Add a new useEffect to fetch the feature panels customization
  useEffect(() => {
    const fetchFeaturePanelsContent = async () => {
      try {
        const response = await fetch('/api/customizations/feature_panels');
        if (response.ok) {
          const data = await response.json();
          setFeaturePanels(data.content);
        }
      } catch (error) {
        console.error('Error fetching feature panels content:', error);
      }
    };
    
    fetchFeaturePanelsContent();
  }, []);

  // Function to fetch newsletter content
  const fetchNewsletterContent = async () => {
    try {
      const response = await fetch('/api/customizations/newsletter');
      
      if (response.ok) {
        const data = await response.json();
        if (data && data.content) {
          setNewsletterContent(data.content);
        }
      }
    } catch (error) {
      console.error('Error fetching newsletter customization:', error);
    }
  };

  // Fetch newsletter content when component mounts
  useEffect(() => {
    fetchNewsletterContent();
  }, []);

  // Listen for newsletter customization updates
  useEffect(() => {
    // Handler for the customization update event
    const handleCustomizationUpdate = (event) => {
      if (event.detail && event.detail.section === 'newsletter') {
        console.log('Newsletter update event received:', event.detail.content);
        setNewsletterContent(event.detail.content);
      }
    };

    // Check localStorage for updates from other tabs
    const checkForUpdates = () => {
      const newsletterLastUpdate = localStorage.getItem('newsletterLastUpdate');
      
      if (newsletterLastUpdate && newsletterLastUpdate !== previousUpdateTime.current) {
        console.log('Newsletter update detected from localStorage');
        previousUpdateTime.current = newsletterLastUpdate;
        fetchNewsletterContent();
      }
    };

    // Reference to store the last update timestamp
    const previousUpdateTime = {
      current: localStorage.getItem('newsletterLastUpdate')
    };

    // Add event listeners
    window.addEventListener('customizationUpdate', handleCustomizationUpdate);
    window.addEventListener('storage', checkForUpdates);
    
    // Remove event listeners on cleanup
    return () => {
      window.removeEventListener('customizationUpdate', handleCustomizationUpdate);
      window.removeEventListener('storage', checkForUpdates);
    };
  }, []);

  // Function to handle newsletter form submission
  const handleNewsletterSubmit = async (e) => {
    e.preventDefault();
    
    // Email validation
    if (!newsletterEmail.trim()) {
      setNewsletterStatus({
        type: 'error',
        message: 'Please enter your email address.'
      });
      return;
    }
    
    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newsletterEmail.trim())) {
      setNewsletterStatus({
        type: 'error',
        message: 'Please enter a valid email address.'
      });
      return;
    }
    
    // Turnstile validation
    if (!turnstileToken.trim()) {
      setTurnstileError('Please complete the security verification.');
      return;
    }
    
    try {
      setIsSubmitting(true);
      setTurnstileError('');
      
      const response = await axios.post('/api/newsletter/subscribe', {
        email: newsletterEmail,
        'cf-turnstile-response': turnstileToken
      });
      
      if (response.data.success) {
        setNewsletterStatus({
          type: 'success',
          message: 'Thank you for subscribing! Please check your email for confirmation.'
        });
        setNewsletterEmail('');
        setTurnstileToken('');
      } else {
        setNewsletterStatus({
          type: 'error',
          message: response.data.message || 'Subscription failed. Please try again.'
        });
      }
    } catch (error) {
      console.error('Newsletter subscription error:', error);
      const errorMessage = error.response?.data?.message || 'Failed to subscribe. Please try again later.';
      setNewsletterStatus({
        type: 'error',
        message: errorMessage
      });
      
      // If Turnstile error, refresh Turnstile
      if (errorMessage.includes('verification') || errorMessage.includes('Security')) {
        setTurnstileError(errorMessage);
        setTurnstileToken('');
      }
    } finally {
      setIsSubmitting(false);
      // Auto-clear status message after 5 seconds
      setTimeout(() => {
        setNewsletterStatus({ type: '', message: '' });
      }, 5000);
    }
  };

  // Helper function to get banner styles based on image size requirements
  const getBannerStyles = (imageSizeRequirements) => {
    if (!imageSizeRequirements) {
      return {}; // Return empty object to use existing CSS classes
    }

    const { width, height, aspectRatio } = imageSizeRequirements;
    const styles = {};
    
    // Apply width if provided
    if (width) {
      styles.width = `${width}px`;
      styles.maxWidth = '100%'; // Ensure it doesn't overflow container
    }
    
    // Apply height if provided
    if (height) {
      styles.height = `${height}px`;
    }
    
    // If aspect ratio is provided along with width, calculate height
    if (aspectRatio && width && !height) {
      const [ratioWidth, ratioHeight] = aspectRatio.split(':').map(Number);
      if (ratioWidth && ratioHeight) {
        const calculatedHeight = (width * ratioHeight) / ratioWidth;
        styles.height = `${calculatedHeight}px`;
      }
    }
    
    // If aspect ratio is provided along with height, calculate width
    if (aspectRatio && height && !width) {
      const [ratioWidth, ratioHeight] = aspectRatio.split(':').map(Number);
      if (ratioWidth && ratioHeight) {
        const calculatedWidth = (height * ratioWidth) / ratioHeight;
        styles.width = `${calculatedWidth}px`;
        styles.maxWidth = '100%';
      }
    }
    
    // If only aspect ratio is provided, use responsive calculations
    if (aspectRatio && !width && !height) {
      const [ratioWidth, ratioHeight] = aspectRatio.split(':').map(Number);
      if (ratioWidth && ratioHeight) {
        // Use CSS aspect-ratio property for modern browsers
        styles.aspectRatio = `${ratioWidth} / ${ratioHeight}`;
        // Fallback for older browsers
        styles.paddingBottom = `${(ratioHeight / ratioWidth) * 100}%`;
      }
    }
    
    return styles;
  };

  // Preload critical images on component mount
  useEffect(() => {
    // Preload hero carousel images
    const preloadImages = [slide1, slide2, slide3, slide4, slide5, opus, louisxllBottle, leChemin, scotchBottle, dodhombBottle];
    preloadImages.forEach(imageSrc => {
      const img = new Image();
      img.src = imageSrc;
    });
  }, []);

  return (
    <div className="bg-white">
      <SEOHead
        title="Liquor Online - Premium Liquor Store | Wine, Beer & Spirits Delivery Canada"
        description="Shop premium liquor, wines, and beers online with fast delivery across Canada. Browse our extensive collection of spirits, wine, and beer from top brands."
        keywords="liquor store online, wine delivery Canada, beer delivery, spirits online, premium liquor, alcohol delivery, liquor online Canada"
        url="https://demo.liquoronline.ca"
        type="website"
      />

      {/* Add CSS for the slide-from-bottom animation to be used on non-hero sections */}
      <style jsx="true">{`
        @keyframes slideFromBottom {
          0% {
            opacity: 0;
            transform: translateY(40px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-from-bottom {
          animation: slideFromBottom 0.8s ease-out forwards;
        }
        
        .swiper-slide {
          transition: all 0.3s ease;
        }
        .swiper-slide-active {
          z-index: 10;
        }
      `}</style>

      {/* Hero Banner */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 md:mt-6 mb-4 md:mb-8 px-4 sm:px-8 md:px-16 lg:px-24 max-w-screen-2xl mx-auto">
        {/* Left Side - Champagnes Carousel */}
        <div className="relative h-[400px] md:h-[500px] overflow-hidden">
          {carouselLoading ? (
            <div className="h-full flex items-center justify-center bg-gray-100">
              <p className="text-gray-500">Loading carousel...</p>
            </div>
          ) : liquorCategories.length > 0 ? (
        <Swiper
            modules={[Pagination, Autoplay, EffectFade]}
            pagination={{
              clickable: true
            }}
            autoplay={{ 
              delay: 5000,
              disableOnInteraction: false
            }}
            loop={true}
            effect="fade"
            fadeEffect={{ crossFade: true }}
            className="h-full carousel-liquor"
            onSlideChange={(swiper) => {
              setActiveIndex(swiper.realIndex);
              setSlideChanged(true);
              setTimeout(() => setSlideChanged(false), 100);
            }}
            key={`carousel-${liquorCategories.length}`} // Force re-render when data changes
          >
            {liquorCategories.map((category, index) => (
              <SwiperSlide key={category.id || index}>
                <div
                  className="relative h-full flex flex-col justify-center pb-8 md:pb-16"
                >
                  {/* Background image with preloading */}
                  <div 
                    className="absolute inset-0 bg-cover bg-center z-0"
                    style={{
                      backgroundImage: `url(${category.backgroundImage})`,
                      transition: 'opacity 0.3s ease-in-out',
                    }}
                  ></div>

                  {/* Dark overlay on the background */}
                  <div className="absolute inset-0 bg-black bg-opacity-50 z-5"></div>

                  {/* Content container with proper z-index */}
                  <div className="relative z-20 flex flex-col items-start justify-end h-full pl-6 sm:pl-10 md:pl-16 pb-16 md:pb-32 w-full md:w-3/5">
                    <h2
                      className="text-white text-4xl sm:text-5xl md:text-6xl font-bold tracking-wide uppercase mb-3 md:mb-6"
                    >
                      {category.title}
                    </h2>
                  
                    <Link
                      to="/shop"
                      className="flex items-center border border-white text-white py-1 sm:py-2 px-4 sm:px-6 rounded-full hover:bg-[#c0a483] hover:border-[#c0a483] hover:text-white transition-colors"
                    >
                      Shop Collection
                      <ArrowRightIcon className="h-4 w-4 ml-2" />
                    </Link>
                  </div>
                  
                  {/* Product image with proper z-index */}
                  <div
                    className="absolute inset-0 flex items-center justify-end pr-0 sm:pr-6 md:pr-12 z-10"
                  >
                    <OptimizedImage 
                      src={category.image}
                      alt={`Image of ${category.title}`}
                      className="h-[280px] sm:h-[320px] md:h-[400px] object-contain md:pl-52"
                      effect="blur"
                      width={400}
                      height={400}
                      style={{
                        opacity: activeIndex === index ? 1 : 0,
                        transition: 'opacity 0.5s ease-in-out'
                      }}
                    />
                  </div>
                </div>
              </SwiperSlide>
            ))}
          </Swiper>
          ) : (
            <div className="h-full flex items-center justify-center bg-gray-800 text-white">
              <p>No carousel items available</p>
            </div>
          )}
          
          {/* Add custom styles for this specific carousel pagination */}
          <style jsx="true">{`
            .carousel-liquor .swiper-pagination-bullet {
              width: 10px;
              height: 10px;
              background: rgba(128, 128, 128, 0.5);
              opacity: 1;
              margin: 0 4px;
            }
            .carousel-liquor .swiper-pagination-bullet-active {
              background: #ffffff;
            }
          `}</style>
        </div>
        
        {/* Right Side - Two Banners */}
        <div className="flex flex-col gap-4">
          {/* Top Banner - Vintage Collections */}
          <div className="relative h-[200px] sm:h-[240px] overflow-hidden group">
            <OptimizedImage 
              src={customizations.vintage_collections.imageUrl || vintageCollectionsBanner} 
              alt="Image of Vintage Collections" 
              className="w-full h-full object-cover transition-all duration-300 group-hover:grayscale"
              effect="blur"
              width={600}
              height={240}
            />
            <div className="absolute inset-0 flex flex-col justify-center p-4 sm:p-8">
              <span className="text-white uppercase tracking-wide text-xs sm:text-sm font-medium">{customizations.vintage_collections.tagline}</span>
              <h3 className="text-white text-3xl sm:text-4xl font-medium mt-1">{customizations.vintage_collections.title}</h3>
              <Link 
                to={customizations.vintage_collections.buttonLink} 
                className="mt-3 md:mt-4 bg-[#b12a2a] hover:bg-[#c0a483] text-white py-1 sm:py-2 px-4 sm:px-6 rounded-full inline-block w-fit"
              >
                {customizations.vintage_collections.buttonText}
              </Link>
            </div>
          </div>
          
          {/* Bottom Banner - Fine Red & White Wines */}
          <div className="relative h-[200px] sm:h-[240px] overflow-hidden group">
            <OptimizedImage 
              src={customizations.fine_wines.imageUrl || winesBanner} 
              alt="Image of Fine Red & White Wines" 
              className="w-full h-full object-cover transition-all duration-300 group-hover:grayscale"
              effect="blur"
              width={600}
              height={240}
            />
            <div className="absolute inset-0 flex flex-col justify-center p-4 sm:p-8">
              <span className="text-white uppercase tracking-wide text-xs sm:text-sm font-medium">
                {customizations.fine_wines.tagline}
              </span>
              <h3 className="text-white text-3xl sm:text-4xl font-medium mt-1">
                {customizations.fine_wines.title}
              </h3>
              <Link
                to={customizations.fine_wines.buttonLink} 
                className="mt-3 md:mt-4 bg-[#b12a2a] hover:bg-[#c0a483] text-white py-1 sm:py-2 px-4 sm:px-6 rounded-full inline-block w-fit"
              >
                {customizations.fine_wines.buttonText}
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Popular Categories */}
      <section className="py-8 md:py-12 bg-white overflow-hidden animate-from-bottom">
        <div className="px-4 mb-6 md:mb-10 container mx-auto">
          <h2 className="text-center text-xl md:text-2xl uppercase mb-2">POPULAR CATEGORIES</h2>
          <div className="flex justify-center">
            <img src={imgTitle} alt="decorative element" className="my-2 md:my-3" width="150" height="30" />
          </div>
        </div>
        
        {/* Full-width carousel container with no padding */}
        <div className="relative w-[90%] sm:w-[85%] md:w-[80%] mx-auto">
          {/* Previous button - updated to match brands gold circular buttons */}
          <div
            className="categories-button-prev absolute -left-2 sm:-left-4 md:-left-8 top-1/2 transform -translate-y-1/2 z-10 w-8 h-8 md:w-10 md:h-10 bg-[#c0a483] hover:bg-black rounded-full flex items-center justify-center text-white cursor-pointer transition-colors duration-300"
          >
            <FaChevronLeft className="text-xs md:text-base" />
          </div>
          
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            spaceBetween={25}
            slidesPerView={5}
            pagination={{ 
              clickable: true,
              el: '.category-pagination' 
            }}
            navigation={{
              prevEl: '.categories-button-prev',
              nextEl: '.categories-button-next'
            }}
            autoplay={{
              delay: 3000,
              disableOnInteraction: false
            }}
            breakpoints={{
              320: { slidesPerView: 1 },
              640: { slidesPerView: 2 },
              768: { slidesPerView: 3 },
              1024: { slidesPerView: 5 },
            }}
            className="mx-0"
            loop={true}
          >
            {popularCategories.map((category) => (
              <SwiperSlide key={category._id || category.id}>
                <div className="flex flex-col items-center">
                  <Link to={category.link} className="flex flex-col items-center">
                    <OptimizedImage 
                      src={category.image} 
                      alt={`Image of ${category.name}`} 
                      className="h-64 object-contain mb-4"
                      effect="blur"
                      width={200}
                      height={256}
                      loading="lazy"
                      style={{ 
                        height: '256px',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                    <h4 className="uppercase text-lg font-medium tracking-wide">{category.name}</h4>
                  </Link>
                </div>
              </SwiperSlide>
            ))}
            
            {/* If there are no categories or still loading, show placeholders */}
            {(popularCategories.length === 0 || popularCategoriesLoading) && (
              <>
                <SwiperSlide>
                  <div className="flex flex-col items-center">
                    <OptimizedImage 
                      src={cognacImg} 
                      alt="Image of Cognac" 
                      className="h-64 object-contain mb-4"
                      effect="blur"
                      width={200}
                      height={256}
                      loading="lazy"
                      style={{ 
                        height: '256px',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                    <h4 className="uppercase text-lg font-medium tracking-wide">COGNAC</h4>
                  </div>
                </SwiperSlide>
                
                <SwiperSlide>
                  <div className="flex flex-col items-center">
                    <OptimizedImage 
                      src={tequilaImg} 
                      alt="Image of Tequila" 
                      className="h-64 object-contain mb-4"
                      effect="blur"
                      width={200}
                      height={256}
                      loading="lazy"
                      style={{ 
                        height: '256px',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                    <h4 className="uppercase text-lg font-medium tracking-wide">TEQUILA</h4>
                  </div>
                </SwiperSlide>
                
                <SwiperSlide>
                  <div className="flex flex-col items-center">
                    <OptimizedImage 
                      src={rumImg} 
                      alt="Image of Rum" 
                      className="h-64 object-contain mb-4"
                      effect="blur"
                      width={200}
                      height={256}
                      loading="lazy"
                      style={{ 
                        height: '256px',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                    <h4 className="uppercase text-lg font-medium tracking-wide">RUM</h4>
                  </div>
                </SwiperSlide>
                
                <SwiperSlide>
                  <div className="flex flex-col items-center">
                    <OptimizedImage 
                      src={beerImg} 
                      alt="Image of Beer" 
                      className="h-64 object-contain mb-4"
                      effect="blur"
                      width={200}
                      height={256}
                      loading="lazy"
                      style={{ 
                        height: '256px',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                    <h4 className="uppercase text-lg font-medium tracking-wide">BEER</h4>
                  </div>
                </SwiperSlide>
                
                <SwiperSlide>
                  <div className="flex flex-col items-center">
                    <OptimizedImage 
                      src={redWineImg} 
                      alt="Image of Red Wine" 
                      className="h-64 object-contain mb-4"
                      effect="blur"
                      width={200}
                      height={256}
                      loading="lazy"
                      style={{ 
                        height: '256px',
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                      }}
                    />
                    <h4 className="uppercase text-lg font-medium tracking-wide">RED WINE</h4>
                  </div>
                </SwiperSlide>
              </>
            )}
          </Swiper>
          
          {/* Next button - updated to match brands gold circular buttons */}
          <div
            className="categories-button-next absolute -right-2 sm:-right-4 md:-right-8 top-1/2 transform -translate-y-1/2 z-10 w-8 h-8 md:w-10 md:h-10 bg-[#c0a483] hover:bg-black rounded-full flex items-center justify-center text-white cursor-pointer transition-colors duration-300"
          >
            <FaChevronRight className="text-xs md:text-base" />
          </div>
        </div>
        
        {/* Pagination dots with updated styling */}
        <div className="category-pagination flex justify-center gap-2 mt-8">
          {/* Swiper will inject the dots here with our styling */}
        </div>

        {/* Add custom CSS for pagination dots and fix button visibility */}
        <style jsx="true">{`
          .category-pagination .swiper-pagination-bullet {
            width: 10px;
            height: 10px;
            background: #e0e0e0;
            opacity: 1;
          }
          .category-pagination .swiper-pagination-bullet-active {
            background: #000000;
          }
          
          /* Override Swiper's default button styles */
          .categories-button-prev::after,
          .categories-button-next::after,
          .brands-button-prev::after,
          .brands-button-next::after {
            display: none;
          }
          
          /* Ensure buttons are clickable with proper z-index */
          .categories-button-prev,
          .categories-button-next {
            z-index: 20;
          }
        `}</style>
      </section>

      {/* Special Deal Banner */}
      <section className="py-0 bg-white w-full animate-from-bottom">
        <div className="w-full">
          <div className="relative overflow-hidden">
            {/* Background image container - separate from content */}
            <div 
              className={`absolute inset-0 bg-cover bg-center ${
                specialDeals?.imageSizeRequirements ? '' : 'h-[300px] md:h-[400px] lg:h-[500px]'
              }`}
              style={{ 
                backgroundImage: `url(${specialDeals?.imageUrl || promoBanner})`,
                ...getBannerStyles(specialDeals?.imageSizeRequirements)
              }}
            ></div>
            {/* Ensure minimum height for content even with custom image size requirements */}
            <div 
              className="relative z-10"
              style={{
                minHeight: specialDeals?.imageSizeRequirements ? '250px' : '',
                paddingTop: specialDeals?.imageSizeRequirements ? '80px' : '',
                paddingBottom: specialDeals?.imageSizeRequirements ? '80px' : ''
              }}
            >
              <div className="container mx-auto h-full flex flex-col justify-center items-end px-4 sm:px-8 md:px-16">
                <AnimatedSection>
                  <h3 className="text-base sm:text-lg md:text-xl font-medium text-black uppercase mb-1 md:mb-2 tracking-widest">
                    {specialDeals?.tagline || "LIQUOR ONLINE"}
                  </h3>
                  <div className="py-1 md:py-2 mb-2 md:mb-4 ">
                    <h2 className="text-xl sm:text-2xl md:text-4xl text-black tracking-wide">
                      {specialDeals?.title || "FINE WINE, SPIRITS & BEER SINCE 2021"}
                    </h2>
                  </div>
                  <p className="text-sm md:text-base text-[#868686] mb-4 md:mb-8 max-w-xl">
                    {specialDeals?.description || "Liquor Online provides over 1600 Alberta Retailers with up to date SKUs, Images, Descriptions, and Customized Pricing to match specific Inventories."}
                  </p>
                  <Link
                    to={specialDeals?.buttonLink || "/shop?special=true"}
                    className="bg-black hover:bg-[#c0a483] text-white font-medium py-2 md:py-3 px-6 md:px-8 inline-flex items-center transition-all duration-300"
                  >
                    {specialDeals?.buttonText || "DISCOVERY"} <ArrowRightIcon className="h-4 w-4 md:h-5 md:w-5 ml-2" />
                  </Link>
                </AnimatedSection>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Recommendations */}
      <section className="py-8 md:py-16 bg-white animate-from-bottom">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <h2 className=" text-black text-center text-xl md:text-2xl uppercase mb-2">
              RECOMMENDATIONS
            </h2>
            <div className="flex justify-center mt-2 md:mt-4 mb-4 md:mb-8">
              <img src={imgTitle} alt="Decorative ornament" className="w-auto" />
            </div>
          </div>

          <div className="relative max-w-[95%] mx-auto px-10">
            {/* Left arrow */}
            <button 
              className="recommendations-prev absolute left-[-40px] top-1/2 transform -translate-y-1/2 z-10 w-8 h-12 text-black flex items-center justify-center font-medium"
              aria-label="Previous"
            >
              <FaChevronLeft className="w-6 h-6 font-medium" />
            </button>

            <Swiper
              modules={[Navigation]}
              spaceBetween={20}
              slidesPerView={4}
              navigation={{
                prevEl: '.recommendations-prev',
                nextEl: '.recommendations-next',
              }}
              autoplay={false}
              loop={false}
              className="recommendations-carousel"
              breakpoints={{
                320: { slidesPerView: 1 },
                640: { slidesPerView: 2, spaceBetween: 20 },
                768: { slidesPerView: 3, spaceBetween: 20 },
                1024: { slidesPerView: 4, spaceBetween: 20 },
              }}
            >
              {recommendedProducts.map((product, index) => (
                <SwiperSlide key={product.id || index}>
                  <Link to={`/product/${product.id || product.sku}`} className="block h-full">
                    <div className="bg-white text-center relative">
                      {/* Image container with border */}
                      <div className="border border-gray-200 p-4 mb-4 relative">
                        {product.isHot && (
                          <div className="absolute top-4 z-50 right-4 bg-[#c0a483] text-white text-xs px-3 py-1 font-medium">
                            Hot
                          </div>
                        )}
                        <div className="h-[250px] md:h-64 flex items-center justify-center relative">
                          {/* Watermark background */}
                          <div className="absolute inset-0 z-0 flex flex-col justify-center overflow-hidden opacity-10 w-full h-full">
                            {[...Array(5)].map((_, row) => (
                              <div key={row} className="flex whitespace-nowrap w-full justify-between gap-10">
                                {[...Array(2)].map((_, col) => (
                                  <span
                                    key={`${row}-${col}`}
                                    className="text-transparent whitespace-nowrap py-8"
                                    style={{
                                      fontSize: '35px',
                                      WebkitTextStroke: '1px #868686',
                                      textStroke: '1px #868686',
                                      letterSpacing: '0.05em',
                                      fontFamily: "'Open Sans', sans-serif",
                                      fontWeight: 400
                                    }}
                                  >
                                    LIQUOR ONLINE
                                  </span>
                                ))}
                              </div>
                            ))}
                          </div>
                          {/* Product image */}
                          <img
                            src={product.image}
                            alt={`Image of ${product.name}`}
                            className="max-h-full max-w-full object-contain relative z-10"
                            style={{
                              maxWidth: recommendationImageSettings.width ? `${recommendationImageSettings.width}px` : undefined,
                              maxHeight: recommendationImageSettings.height ? `${recommendationImageSettings.height}px` : undefined,
                              aspectRatio: recommendationImageSettings.aspectRatio || undefined,
                            }}
                          />
                        </div>
                      </div>
                      {/* Text outside of border */}
                      <div className="pt-2">
                        <h3 className="text-xs md:text-sm uppercase font-bold tracking-wider mb-2 text-center">{product.name}</h3>
                        <p className="text-[#c0a483] font-bold text-lg">${product.price.toLocaleString()}</p>
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Right arrow */}
            <button 
              className="recommendations-next absolute right-[-40px] top-1/2 transform -translate-y-1/2 z-10 w-12 h-12 text-black flex items-center justify-center"
              aria-label="Next"
            >
              <FaChevronRight className="w-6 h-6" />
            </button>

            <style jsx="true">{`
              .recommendations-carousel .swiper-slide {
                height: auto;
              }
              .recommendations-carousel {
                padding: 0;
              }
              .recommendations-prev, .recommendations-next {
                cursor: pointer;
              }
              @media (max-width: 768px) {
                .recommendations-prev {
                  left: -20px;
                }
                .recommendations-next {
                  right: -20px;
                }
              }
            `}</style>
          </div>
        </div>
      </section>

      {/* Feature Panels Section */}
      <section className="py-8 md:py-16 bg-white animate-from-bottom">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row gap-4 md:gap-6 w-full">
            {/* Wine In Time Club Panel */}
            <div className="relative overflow-hidden md:col-span-4 group w-full md:w-[35%] mx-auto">
              <div className="absolute inset-[15px] border border-white z-10 pointer-events-none"></div>
              <img
                src={featurePanels?.panel1?.imageUrl || banner13}
                alt="Image of Wine In Time Club feature panel"
                className="w-full h-[300px] md:h-[400px] object-cover transition-all duration-500 group-hover:grayscale"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-end text-center p-6 md:p-10">
                <div>
                </div>
                <div>
                  <p className="text-white text-xs sm:text-sm font-serif uppercase mb-1 md:mb-2">{featurePanels?.panel1?.smallHeading || "No Commitment"}</p>
                  <h3 className="text-white text-xl sm:text-2xl font-serif uppercase mb-2 md:mb-3">{featurePanels?.panel1?.mainHeading || "WINE IN TIME CLUB"}</h3>
                  <Link
                    to={featurePanels?.panel1?.linkUrl || "/contact"}
                    className="mt-auto text-white uppercase text-xs sm:text-sm tracking-wider relative group"
                  >
                    <span>{featurePanels?.panel1?.linkText || "JOIN NOW"}</span>
                    <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-full h-[2px] bg-white group-hover:w-[40%] transition-all duration-500"></span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Liquor Online Panel */}
            <div className="relative overflow-hidden md:col-span-4 group w-full md:w-[25%] mx-auto">
              <div className="absolute inset-[15px] border border-white z-10 pointer-events-none"></div>
              <img
                src={featurePanels?.panel2?.imageUrl || banner14}
                alt="Image of Liquor Online feature panel"
                className="w-full h-[300px] md:h-[400px] object-cover transition-all duration-500 group-hover:grayscale"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-end text-center p-6 md:p-10">
                <div></div>
                <div>
                  {featurePanels?.panel2?.smallHeading && (
                    <p className="text-white text-xs sm:text-sm font-serif uppercase mb-1 md:mb-2">{featurePanels.panel2.smallHeading}</p>
                  )}
                  <h3 className="text-white text-xl sm:text-2xl font-serif uppercase mb-2 md:mb-3">{featurePanels?.panel2?.mainHeading || "LIQUOR ONLINE"}</h3>
                  <Link
                    to={featurePanels?.panel2?.linkUrl || "/contact"}
                    className="mt-auto text-white uppercase text-xs sm:text-sm tracking-wider relative group"
                  >
                    <span>{featurePanels?.panel2?.linkText || "CONTACT US TODAY"}</span>
                    <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-full h-[2px] bg-white group-hover:w-[40%] transition-all duration-500"></span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Virtual Tasting Panel */}
            <div className="relative overflow-hidden md:col-span-4 group w-full md:w-[35%] mx-auto">
              <div className="absolute inset-[15px] border border-white z-10 pointer-events-none"></div>
              <img
                src={featurePanels?.panel3?.imageUrl || banner15}
                alt="Image of Virtual Tasting & Events feature panel"
                className="w-full h-[300px] md:h-[400px] object-cover transition-all duration-500 group-hover:grayscale"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-end text-center p-6 md:p-10">
                <div>
                </div>
                <div>
                  <p className="text-white text-xs sm:text-sm font-serif uppercase mb-1 md:mb-2">{featurePanels?.panel3?.smallHeading || "Virtual"}</p>
                  <h3 className="text-white text-xl sm:text-2xl font-serif uppercase mb-2 md:mb-3">{featurePanels?.panel3?.mainHeading || "TASTING & EVENTS"}</h3>
                  <Link
                    to={featurePanels?.panel3?.linkUrl || "/private-commercial"}
                    className="mt-auto text-white uppercase text-xs sm:text-sm tracking-wider relative group"
                  >
                    <span>{featurePanels?.panel3?.linkText || "LEARN MORE"}</span>
                    <span className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-full h-[2px] bg-white group-hover:w-[40%] transition-all duration-500"></span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trending */}
      <section className="py-8 md:py-16 bg-white animate-from-bottom">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8 md:mb-12">
            <h2 className="text-2xl md:text-3xl text-black uppercase">
              TRENDING Products
            </h2>
            <div className="flex justify-center mt-2 md:mt-4 mb-4 md:mb-8">
              <img src={imgTitle} alt="Decorative ornament" className="w-auto" />
            </div>
          </div>

          <div className="relative max-w-[95%] mx-auto px-10">
            {/* Left arrow */}
            <button 
              className="trending-prev absolute left-[-40px] top-1/2 transform -translate-y-1/2 z-10 w-8 h-12 text-black flex items-center justify-center font-medium"
              aria-label="Previous"
            >
              <FaChevronLeft className="w-6 h-6 font-medium" />
            </button>

            <Swiper
              modules={[Navigation]}
              spaceBetween={20}
              slidesPerView={4}
              navigation={{
                prevEl: '.trending-prev',
                nextEl: '.trending-next',
              }}
              autoplay={false}
              loop={false}
              className="trending-carousel"
              breakpoints={{
                320: { slidesPerView: 1 },
                640: { slidesPerView: 2, spaceBetween: 20 },
                768: { slidesPerView: 3, spaceBetween: 20 },
                1024: { slidesPerView: 4, spaceBetween: 20 },
              }}
            >
              {trendingProducts.map((product, index) => (
                <SwiperSlide key={product.id || index}>
                  <Link to={`/product/${product.id || product.sku}`} className="block h-full">
                    <div className="bg-white text-center relative">
                      {/* Image container with border */}
                      <div className="border border-gray-200 p-4 mb-4 relative">
                        {product.isHot && (
                          <div className="absolute top-4 z-50 right-4 bg-[#c0a483] text-white text-xs px-3 py-1 font-medium">
                            Hot
                          </div>
                        )}
                        <div className="h-[250px] md:h-64 flex items-center justify-center relative">
                          {/* Watermark background */}
                          <div className="absolute inset-0 z-0 flex flex-col justify-center overflow-hidden opacity-10 w-full h-full">
                            {[...Array(5)].map((_, row) => (
                              <div key={row} className="flex whitespace-nowrap w-full justify-between gap-10">
                                {[...Array(2)].map((_, col) => (
                                  <span
                                    key={`${row}-${col}`}
                                    className="text-transparent whitespace-nowrap py-8"
                                    style={{
                                      fontSize: '35px',
                                      WebkitTextStroke: '1px #868686',
                                      textStroke: '1px #868686',
                                      letterSpacing: '0.05em',
                                      fontFamily: "'Open Sans', sans-serif",
                                      fontWeight: 400
                                    }}
                                  >
                                    LIQUOR ONLINE
                                  </span>
                                ))}
                              </div>
                            ))}
                          </div>
                          {/* Product image */}
                          <img
                            src={product.image}
                            alt={`Image of ${product.name}`}
                            className="max-h-full max-w-full object-contain relative z-10"
                            style={{
                              maxWidth: trendingImageSettings.width ? `${trendingImageSettings.width}px` : undefined,
                              maxHeight: trendingImageSettings.height ? `${trendingImageSettings.height}px` : undefined,
                              aspectRatio: trendingImageSettings.aspectRatio || undefined,
                            }}
                          />
                        </div>
                      </div>
                      {/* Text outside of border */}
                      <div className="pt-2">
                        <h3 className="text-xs md:text-sm uppercase font-bold tracking-wider mb-2 text-center">{product.name}</h3>
                        <p className="text-[#c0a483] font-bold text-lg">${product.price.toLocaleString()}</p>
                      </div>
                    </div>
                  </Link>
                </SwiperSlide>
              ))}
            </Swiper>

            {/* Right arrow */}
            <button 
              className="trending-next absolute right-[-40px] top-1/2 transform -translate-y-1/2 z-10 w-8 h-12 text-black flex items-center justify-center font-medium"
              aria-label="Next"
            >
              <FaChevronRight className="w-6 h-6 font-medium" />
            </button>

            <style jsx="true">{`
              .trending-carousel .swiper-slide {
                height: auto;
              }
              .trending-carousel {
                padding: 0;
              }
              .trending-prev, .trending-next {
                cursor: pointer;
              }
              @media (max-width: 768px) {
                .trending-prev {
                  left: -20px;
                }
                .trending-next {
                  right: -20px;
                }
              }
            `}</style>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-8 md:py-16 relative animate-from-bottom">
        {/* Background image container - applies size requirements only to background */}
        <div 
          className="absolute inset-0 z-0 w-full"
          style={{
            minHeight: '500px', // Ensure minimum height for good content display
            ...getBannerStyles(testimonialBackground?.imageSizeRequirements)
          }}
        >
          <img 
            src={testimonialBackground?.imageUrl || banner12} 
            alt="Background image for testimonials section" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0"></div>
        </div>

        <div className="container px-4 relative z-10">
          <div className="max-w-full sm:max-w-2xl md:max-w-4xl md:mx-0 mx-auto">
            <Swiper
              modules={[Pagination, Autoplay]}
              spaceBetween={0}
              slidesPerView={1}
              pagination={{
                clickable: true,
                el: '.testimonial-pagination'
              }}
              autoplay={{
                delay: 5000,
                disableOnInteraction: false
              }}
              loop={true}
              className="testimonial-swiper"
            >
              {/* Render testimonials from database if available */}
              {clientTestimonials.length > 0 ? (
                clientTestimonials.map((testimonial) => (
                  <SwiperSlide key={testimonial._id}>
                    <div className="text-center px-4 md:px-20">
                      <div className="flex justify-center mb-4 md:mb-6">
                        <FaQuoteLeft className="text-[#c0a483] text-4xl md:text-7xl" />
                      </div>
                      <div className="flex justify-center mb-4 md:mb-6">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <StarIcon key={i} className="h-4 w-4 md:h-5 md:w-5 text-[#ffc107]" />
                        ))}
                      </div>
                      <p className="text-black text-lg sm:text-2xl md:text-[30px] leading-[28px] sm:leading-[32px] md:leading-[35px] mb-6 md:mb-8 font-serif font-normal">
                        {testimonial.quote}
                      </p>
                      <div className="flex flex-col items-center">
                        <img
                          src={testimonial.image}
                          alt={`Image of ${testimonial.name}`}
                          className="w-12 h-12 md:w-16 md:h-16 rounded-full mb-2 md:mb-3 border-2 border-[#c0a483]"
                        />
                        <h4 className="font-serif text-gray-800 uppercase font-bold text-sm md:text-base">{testimonial.name}</h4>
                      </div>
                    </div>
                  </SwiperSlide>
                ))
              ) : (
                <>
                  {/* Fallback testimonials if no data from API */}
                  <SwiperSlide>
                    <div className="text-center px-4 md:px-20">
                      <div className="flex justify-center mb-4 md:mb-6">
                        <FaQuoteLeft className="text-[#c0a483] text-4xl md:text-7xl" />
                      </div>
                      <div className="flex justify-center mb-4 md:mb-6">
                        {[...Array(4)].map((_, i) => (
                          <StarIcon key={i} className="h-4 w-4 md:h-5 md:w-5 text-[#ffc107]" />
                        ))}
                      </div>
                      <p className="text-black text-lg sm:text-2xl md:text-[30px] leading-[28px] sm:leading-[32px] md:leading-[35px] mb-6 md:mb-8 font-serif font-normal">
                        Liquor Online updated our full database and products to perfectly sync with LiquorConnect, BDL, and all other major distributors. They saved us months or work!
                      </p>
                      <div className="flex flex-col items-center">
                        <img
                          src={testimonyDF}
                          alt="Image of Darrell Forbes"
                          className="w-12 h-12 md:w-16 md:h-16 rounded-full mb-2 md:mb-3 border-2 border-[#c0a483]"
                        />
                        <h4 className="font-serif text-gray-800 uppercase font-bold text-sm md:text-base">Darrell Forbes</h4>
                      </div>
                    </div>
                  </SwiperSlide>

                  <SwiperSlide>
                    <div className="text-center px-4 md:px-20">
                      <div className="flex justify-center mb-4 md:mb-6">
                        <FaQuoteLeft className="text-[#c0a483] text-4xl md:text-7xl" />
                      </div>
                      <div className="flex justify-center mb-4 md:mb-6">
                        {[...Array(4)].map((_, i) => (
                          <StarIcon key={i} className="h-4 w-4 md:h-5 md:w-5 text-[#ffc107]" />
                        ))}
                      </div>
                      <p className="text-black text-lg sm:text-2xl md:text-[30px] leading-[28px] sm:leading-[32px] md:leading-[35px] mb-6 md:mb-8 font-serif font-normal">
                        Liquor Online has saved us thousands of dollars by keeping our store inventory and POS systems all up to date with real-time data every week .. highly recommended !!
                      </p>
                      <div className="flex flex-col items-center">
                        <img
                          src={testimonyLK}
                          alt="Image of Lyndsey Kletchco"
                          className="w-12 h-12 md:w-16 md:h-16 rounded-full mb-2 md:mb-3 border-2 border-[#c0a483]"
                        />
                        <h4 className="font-serif text-gray-800 uppercase font-bold text-sm md:text-base">Lyndsey Kletchco</h4>
                      </div>
                    </div>
                  </SwiperSlide>

                  <SwiperSlide>
                    <div className="text-center px-4 md:px-20">
                      <div className="flex justify-center mb-4 md:mb-6">
                        <FaQuoteLeft className="text-[#c0a483] text-4xl md:text-7xl" />
                      </div>
                      <div className="flex justify-center mb-4 md:mb-6">
                        {[...Array(4)].map((_, i) => (
                          <StarIcon key={i} className="h-4 w-4 md:h-5 md:w-5 text-[#ffc107]" />
                        ))}
                      </div>
                      <p className="text-black text-lg sm:text-2xl md:text-[30px] leading-[28px] sm:leading-[32px] md:leading-[35px] mb-6 md:mb-8 font-serif font-normal">
                        We were never able to have our order desk, warehouse, shipping and product SKU's, names and labels to all match until Liquor Online came to the rescue .. now we can update all LTO's, discontinued, new items and new products automatically in minutes.
                      </p>
                      <div className="flex flex-col items-center">
                        <img
                          src={testimonyFS}
                          alt="Image of Frank Sommers"
                          className="w-12 h-12 md:w-16 md:h-16 rounded-full mb-2 md:mb-3 border-2 border-[#c0a483]"
                        />
                        <h4 className="font-serif text-gray-800 uppercase font-bold text-sm md:text-base">Frank Sommers</h4>
                      </div>
                    </div>
                  </SwiperSlide>

                  <SwiperSlide>
                    <div className="text-center px-4 md:px-20">
                      <div className="flex justify-center mb-4 md:mb-6">
                        <FaQuoteLeft className="text-[#c0a483] text-4xl md:text-7xl" />
                      </div>
                      <div className="flex justify-center mb-4 md:mb-6">
                        {[...Array(4)].map((_, i) => (
                          <StarIcon key={i} className="h-4 w-4 md:h-5 md:w-5 text-[#ffc107]" />
                        ))}
                      </div>
                      <p className="text-black text-lg sm:text-2xl md:text-[30px] leading-[28px] sm:leading-[32px] md:leading-[35px] mb-6 md:mb-8 font-serif font-normal">
                        The best online liquor store in Alberta! I've been using them for years and they never disappoint.
                      </p>
                      <div className="flex flex-col items-center">
                        <img
                          src={testimonyTH}
                          alt="Image of Ted Houston"
                          className="w-12 h-12 md:w-16 md:h-16 rounded-full mb-2 md:mb-3 border-2 border-[#c0a483]"
                        />
                        <h4 className="font-serif text-gray-800 uppercase font-bold text-sm md:text-base">ted houston</h4>
                      </div>
                    </div>
                  </SwiperSlide>
                </>
              )}
            </Swiper>

            <div className="testimonial-pagination flex justify-center gap-2 mt-6 md:mt-10"></div>
          </div>
        </div>
      </section>

      {/* BrandShowcase Component */}
      <section className="py-8 md:py-16 bg-white animate-from-bottom">
        <div className="container mx-auto px-4">
          <h2 className="text-xl md:text-2xl text-center uppercase mb-4 md:mb-8">
            TOP BRANDS
          </h2>
          <BrandShowcase />
        </div>
      </section>

      {/* Newsletter Section - Moved from Footer */}
      <section className="py-6 md:py-10 bg-[#C0A483] relative animate-from-bottom">
        <div className="container mx-auto px-4 flex flex-col items-center text-[#7a7a7a] justify-center">
          <div className="max-w-4xl mx-auto text-center flex flex-col md:flex-row gap-6 md:gap-28 items-center justify-center">
            <div className="text-center md:text-left">
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-white uppercase mb-1 md:mb-2 select-none">
                {newsletterContent?.heading || 'Sign Up For Newsletter'}
              </h2>
              <p className="text-[#333333] mb-4 md:mb-6 text-xs md:text-sm font-[400] font-serif">
                {newsletterContent?.subheading || 'Subscribe to get the latest updates about our store'}
              </p>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col w-full md:w-auto">
              <div className="flex flex-col sm:flex-row sm:items-stretch gap-0 max-w-xl mx-auto w-full">
                <input
                  type="email"
                  placeholder="Your email address..."
                  className="flex-grow px-4 md:px-5 py-2 mb-4 md:mb-0 md:py-3 focus:outline-none text-gray-700 w-full sm:w-[320px]"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  required
                />
                <button
                  type="submit"
                  className="bg-black text-white font-medium px-6 md:px-8 py-2 md:py-3 uppercase transition-colors"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Submitting...' : 'Submit'}
                </button>
              </div>

               {/* Checkbox for Data Protection */}
        <label className="mt-4 text-xs text-left text-[#333333] flex items-start gap-2">
          <input type="checkbox" required className="mt-0" />
          <span>
            I accept the <a href="/privacy-policy" target="_blank" className="underline hover:text-black">data protection policy</a>.
          </span>
        </label>

              {/* Turnstile Component */}
              <Turnstile 
                show={showTurnstile}
                onCaptchaChange={setTurnstileToken}
                error={turnstileError}
                onRefresh={() => setTurnstileToken('')}
              />
              
              {/* Status message */}
              {newsletterStatus.message && (
                <div className={`text-sm mt-2 ${
                  newsletterStatus.type === 'success' ? 'text-white' : 'text-red-100'
                }`}>
                  {newsletterStatus.message}
                </div>
              )}
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HomePage;
