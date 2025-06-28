import { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { 
  ShoppingCartIcon, 
  HeartIcon, 
  UserIcon, 
  MagnifyingGlassIcon, 
  Bars3Icon, 
  XMarkIcon,
  PhoneIcon,
  MapPinIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  BellIcon
} from '@heroicons/react/24/outline';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { getFilters } from '../../data/productLoader';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { useUserAuth } from '../../contexts/UserAuthContext';
import { useSalesRepAuth } from '../../contexts/SalesRepAuthContext';
import NotificationBell from './NotificationBell';
import { GoogleLogin } from '@react-oauth/google';
import { useTaxonomy } from '../../context/TaxonomyContext';
import { useProducts } from '../../context/ProductContext';
import Turnstile from '../common/Turnstile';

// Import styles
import '../../styles/navbar.css';

// Import logo
import logoGif from '../../assets/images/Logo.png';

const NavBar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [loginFormOpen, setLoginFormOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Check if admin is logged in
  const { isAuthenticated: isAdminAuthenticated } = useAdminAuth();

  // Check if user is logged in
  const { 
    user, 
    isAuthenticated: isUserAuthenticated, 
    login: userLogin, 
    logout: userLogout,
    error: userAuthError, 
    loading: userAuthLoading,
    loginWithGoogle
  } = useUserAuth();
  
  // Check if sales representative is logged in
  const { 
    salesRep, 
    isAuthenticated: isSalesRepAuthenticated,
    logout: salesRepLogout
  } = useSalesRepAuth();

  // Get cart state from context
  const { cartItems, cartTotal, removeFromCart, updateCartItemQuantity, cartCount } = useCart();

  // Get wishlist state from context
  const { wishlistItems, wishlistCount, removeFromWishlist, isInWishlist } = useWishlist();

  // Get taxonomy data for dynamic dropdown menus
  const { categories, brands, countries, varietals, types, loading: taxonomyLoading } = useTaxonomy();

  // Get products from ProductContext - same as in ShopPage
  const { products, loading: productsLoading } = useProducts();

  // State for wine types to be displayed
  const [wineTypes, setWineTypes] = useState([]);
  // State for wine-specific brands to be displayed
  const [wineBrands, setWineBrands] = useState([]);
  // State for wine-specific countries to be displayed
  const [wineCountries, setWineCountries] = useState([]);
  // State for wine-specific varietals to be displayed
  const [wineVarietals, setWineVarietals] = useState([]);
  // State for spirit types to be displayed
  const [spiritTypes, setSpiritTypes] = useState([]);
  // State for spirit-specific brands
  const [spiritBrands, setSpiritBrands] = useState([]);
  // State for spirit-specific countries
  const [spiritCountries, setSpiritCountries] = useState([]);
  // State for beer types to be displayed
  const [beerTypes, setBeerTypes] = useState([]);
  // State for beer-specific brands
  const [beerBrands, setBeerBrands] = useState([]);
  // State for beer-specific countries
  const [beerCountries, setBeerCountries] = useState([]);

  const [filters, setFilters] = useState({ categories: [], brands: [] });
  
  useEffect(() => {
    const { categories, brands } = getFilters();
    setFilters({ categories, brands });
  }, []);

  // Mobile menu state enhancement
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // State to track which mobile menu section is currently open
  const [openSection, setOpenSection] = useState(null);

  // Add refs for each dropdown
  const winesDropdownRef = useRef(null);
  const spiritsDropdownRef = useRef(null);
  const beerDropdownRef = useRef(null);
  const specialDropdownRef = useRef(null);
  
  // Add refs for the navbar and each dropdown
  const navbarRef = useRef(null);
  
  // Function to handle clicks on links inside dropdowns
  const handleDropdownLinkClick = (e, dropdownRef) => {
    // Don't apply this to mobile menu
    if (window.innerWidth < 768) return;
    
    // Add a class to temporarily disable the hover effect
    if (dropdownRef.current) {
      dropdownRef.current.classList.add('disable-hover');
      // Remove the class after a brief delay to allow navigation
      setTimeout(() => {
        if (dropdownRef.current) {
          dropdownRef.current.classList.remove('disable-hover');
        }
      }, 100);
    }
  };

  // Function to handle main navlink clicks (parent dropdown links)
  const handleNavLinkClick = (e, dropdownRef) => {
    // Don't apply this to mobile menu
    if (window.innerWidth < 768) return;
    
    // For main nav links, we want normal navigation, but need to close the dropdown
    // Add the class to disable hover
    if (dropdownRef.current) {
      // Add a slight delay to allow the click to process
      setTimeout(() => {
        dropdownRef.current.classList.add('disable-hover');
        // Remove the class after navigation
        setTimeout(() => {
          if (dropdownRef.current) {
            dropdownRef.current.classList.remove('disable-hover');
          }
        }, 300);
      }, 10);
    }
  };

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (mobileMenuOpen && !event.target.closest('.mobile-menu') && !event.target.closest('.mobile-menu-button')) {
        setMobileMenuOpen(false);
      }
      
      if (loginFormOpen && !event.target.closest('.login-form') && !event.target.closest('.login-trigger')) {
        setLoginFormOpen(false);
      }

      if (profileDropdownOpen && !event.target.closest('.profile-dropdown') && !event.target.closest('.profile-trigger')) {
        setProfileDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [mobileMenuOpen, loginFormOpen, profileDropdownOpen]);

  // Improve the viewport meta tag for better responsiveness
  useEffect(() => {
    let meta = document.querySelector('meta[name="viewport"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'viewport';
      document.getElementsByTagName('head')[0].appendChild(meta);
    }
    meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
    
    // Add Open Sans font if not already present
    if (!document.querySelector('link[href*="Open+Sans"]')) {
      const fontLink = document.createElement('link');
      fontLink.rel = 'stylesheet';
      fontLink.href = 'https://fonts.googleapis.com/css2?family=Open+Sans:wght@400;600&display=swap';
      document.head.appendChild(fontLink);
    }
  }, []);

  // Make sure header stays responsive when window resizes
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768 && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, [mobileMenuOpen]);

  // Lock body scroll when mobile menu is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [mobileMenuOpen]);

  // Extract wine, spirit, and beer types directly from product data
  // This exactly matches what ShopPage does
  useEffect(() => {
    if (!productsLoading && products && products.length > 0) {
      console.log('Extracting types from products data:', products.length);
      
      // Filter products by category
      const wineProducts = products.filter(product => {
        const category = product.category || product['tax:product_cat'];
        return category && category.toLowerCase() === 'wine';
      });

      const spiritProducts = products.filter(product => {
        const category = product.category || product['tax:product_cat'];
        return category && category.toLowerCase() === 'spirits';
      });

      // Updated to include both "beer" and "beer & more" categories
      const beerProducts = products.filter(product => {
        const category = product.category || product['tax:product_cat'];
        return category && (category.toLowerCase() === 'beer' || category.toLowerCase() === 'beer & more');
      });

      // Extract unique types from filtered products
      // This is exactly how ShopPage does it
      const wineTypesList = [...new Set(wineProducts.map(product => product.type || product['tax:type']).filter(Boolean))];
      const spiritTypesList = [...new Set(spiritProducts.map(product => product.type || product['tax:type']).filter(Boolean))];
      const beerTypesList = [...new Set(beerProducts.map(product => product.type || product['tax:type']).filter(Boolean))];
      
      // Extract wine-specific brands, countries, and varietals
      const wineBrandsList = [...new Set(wineProducts.map(product => product.brand || product['tax:product_brand']).filter(Boolean))];
      const wineCountriesList = [...new Set(wineProducts.map(product => product.country || product['tax:Country']).filter(Boolean))];
      const wineVarietalsList = [...new Set(wineProducts.map(product => product.varietal || product['tax:varietal']).filter(Boolean))];

      // Extract spirit-specific brands and countries
      const spiritBrandsList = [...new Set(spiritProducts.map(product => product.brand || product['tax:product_brand']).filter(Boolean))];
      const spiritCountriesList = [...new Set(spiritProducts.map(product => product.country || product['tax:Country']).filter(Boolean))];

      // Extract beer-specific brands and countries
      const beerBrandsList = [...new Set(beerProducts.map(product => product.brand || product['tax:product_brand']).filter(Boolean))];
      const beerCountriesList = [...new Set(beerProducts.map(product => product.country || product['tax:Country']).filter(Boolean))];

      console.log('Extracted wine types from products:', wineTypesList);
      console.log('Extracted wine brands from products:', wineBrandsList);
      console.log('Extracted wine countries from products:', wineCountriesList);
      console.log('Extracted wine varietals from products:', wineVarietalsList);
      console.log('Extracted spirit types from products:', spiritTypesList);
      console.log('Extracted spirit brands from products:', spiritBrandsList);
      console.log('Extracted spirit countries from products:', spiritCountriesList);
      console.log('Extracted beer types from products:', beerTypesList);
      console.log('Extracted beer brands from products:', beerBrandsList);
      console.log('Extracted beer countries from products:', beerCountriesList);

      // Store the original category for each type, brand, and country for beer
      // This will help generate the correct links that preserve the original category
      const beerTypesByCategory = beerProducts.reduce((acc, product) => {
        const type = product.type || product['tax:type'];
        const category = product.category || product['tax:product_cat'];
        if (type && category) {
          if (!acc[type]) acc[type] = category;
        }
        return acc;
      }, {});

      const beerBrandsByCategory = beerProducts.reduce((acc, product) => {
        const brand = product.brand || product['tax:product_brand'];
        const category = product.category || product['tax:product_cat'];
        if (brand && category) {
          if (!acc[brand]) acc[brand] = category;
        }
        return acc;
      }, {});

      const beerCountriesByCategory = beerProducts.reduce((acc, product) => {
        const country = product.country || product['tax:Country'];
        const category = product.category || product['tax:product_cat'];
        if (country && category) {
          if (!acc[country]) acc[country] = category;
        }
        return acc;
      }, {});

      setWineTypes(wineTypesList);
      setWineBrands(wineBrandsList);
      setWineCountries(wineCountriesList);
      setWineVarietals(wineVarietalsList);
      setSpiritTypes(spiritTypesList);
      setSpiritBrands(spiritBrandsList);
      setSpiritCountries(spiritCountriesList);
      setBeerTypes(beerTypesList);
      setBeerBrands(beerBrandsList);
      setBeerCountries(beerCountriesList);
      
      // Store the category mapping for beer items
      window.beerTypesByCategory = beerTypesByCategory;
      window.beerBrandsByCategory = beerBrandsByCategory;
      window.beerCountriesByCategory = beerCountriesByCategory;
    }
  }, [products, productsLoading]);

  // First, add a useEffect to debug the taxonomy data (add after other useEffects)
  useEffect(() => {
    // Log taxonomy data when it changes
    if (!taxonomyLoading) {
      console.log('Taxonomy data loaded:', {
        types: types?.length || 0,
        varietals: varietals?.length || 0,
        brands: brands?.length || 0,
        countries: countries?.length || 0
      });
    }
  }, [taxonomyLoading, types, varietals, brands, countries]);

  const toggleNav = () => {
    setIsOpen(!isOpen);
  };

  const toggleCart = () => {
    setCartOpen(!cartOpen);
  };

  const toggleSearch = () => {
    setSearchOpen(!searchOpen);
    if (searchOpen) {
      setSearchTerm('');
      setSearchResults([]);
    }
  };
  
  const toggleLoginForm = () => {
    setLoginFormOpen(!loginFormOpen);
  };

  const toggleProfileDropdown = () => {
    setProfileDropdownOpen(!profileDropdownOpen);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchTerm.trim())}`);
      setSearchOpen(false);
      setSearchTerm('');
      setSearchResults([]);
    }
  };

  // Add function to handle search input changes
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchTerm(value);
    
    // If search term is empty, clear results
    if (!value.trim()) {
      setSearchResults([]);
      return;
    }
    
    // Filter products based on search term
    if (products && products.length > 0) {
      const lowerCaseValue = value.toLowerCase();
      const filtered = products
        .filter(product => {
          // Check for match in all relevant product fields
          return (
            // Basic fields
            (product.name && product.name.toLowerCase().includes(lowerCaseValue)) ||
            (product.description && product.description.toLowerCase().includes(lowerCaseValue)) ||
            (product.post_title && product.post_title.toLowerCase().includes(lowerCaseValue)) ||
            (product.post_excerpt && product.post_excerpt.toLowerCase().includes(lowerCaseValue)) ||
            
            // SKU (exact match or partial match)
            (product.sku && product.sku.toString().toLowerCase().includes(lowerCaseValue)) ||
            
            // Taxonomies
            (product.brand && product.brand.toLowerCase().includes(lowerCaseValue)) ||
            (product.category && product.category.toLowerCase().includes(lowerCaseValue)) ||
            (product.type && product.type.toLowerCase().includes(lowerCaseValue)) ||
            (product.country && product.country.toLowerCase().includes(lowerCaseValue)) ||
            (product.varietal && product.varietal.toLowerCase().includes(lowerCaseValue)) ||
            (product.region && product.region.toLowerCase().includes(lowerCaseValue)) ||
            
            // Alternative taxonomy fields
            (product['tax:product_brand'] && product['tax:product_brand'].toLowerCase().includes(lowerCaseValue)) ||
            (product['tax:product_cat'] && product['tax:product_cat'].toLowerCase().includes(lowerCaseValue)) ||
            (product['tax:type'] && product['tax:type'].toLowerCase().includes(lowerCaseValue)) ||
            (product['tax:Country'] && product['tax:Country'].toLowerCase().includes(lowerCaseValue)) ||
            (product['tax:wine_varietal'] && product['tax:wine_varietal'].toLowerCase().includes(lowerCaseValue)) ||
            
            // Tags
            (product['tax:product_tag'] && product['tax:product_tag'].toLowerCase().includes(lowerCaseValue)) ||
            
            // Tags array if it exists
            (product.tags && Array.isArray(product.tags) && 
              product.tags.some(tag => tag.toLowerCase().includes(lowerCaseValue))) ||
            
            // Attributes
            (product['attribute:pa_color'] && product['attribute:pa_color'].toLowerCase().includes(lowerCaseValue)) ||
            (product['attribute:pa_product-volume'] && product['attribute:pa_product-volume'].toLowerCase().includes(lowerCaseValue)) ||
            (product['attribute:pa_product-count'] && product['attribute:pa_product-count'].toLowerCase().includes(lowerCaseValue)) ||
            
            // Size/volume/weight
            (product.size && product.size.toLowerCase().includes(lowerCaseValue)) ||
            (product.weight && product.weight.toLowerCase().includes(lowerCaseValue)) ||
            (product.alcohol && product.alcohol.toLowerCase().includes(lowerCaseValue))
          );
        })
        .slice(0, 5); // Limit to 5 results for performance
      setSearchResults(filtered);
    }
  };

  // Handle clicks outside search
  useEffect(() => {
    const handleSearchClickOutside = (event) => {
      if (searchOpen && 
          !event.target.closest('.search-dropdown') && 
          !event.target.closest('.search-trigger')) {
        setSearchOpen(false);
        setSearchTerm('');
        setSearchResults([]);
      }
    };
    
    document.addEventListener('mousedown', handleSearchClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleSearchClickOutside);
    };
  }, [searchOpen]);

  // Calculate subtotal - we're now using cartItems directly from context
  const subtotal = cartItems.reduce((acc, item) => acc + ((item.salePrice || item.price) * item.quantity), 0);

  // Form state for user login
  const [loginForm, setLoginForm] = useState({
    username: '',
    password: '',
    rememberMe: false
  });

  // Turnstile state for navbar login
  const [showNavbarTurnstile, setShowNavbarTurnstile] = useState(false);
  const [navbarTurnstileToken, setNavbarTurnstileToken] = useState('');
  const [navbarTurnstileError, setNavbarTurnstileError] = useState('');

  // Handle login form change
  const handleLoginFormChange = (e) => {
    const { name, value, checked, type } = e.target;
    setLoginForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  // Handle login form submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    
    // Show Turnstile if not already shown
    if (!showNavbarTurnstile) {
      setShowNavbarTurnstile(true);
      setNavbarTurnstileError('');
      return;
    }

    // Validate Turnstile
    if (!navbarTurnstileToken.trim()) {
      setNavbarTurnstileError('Please complete the security verification');
      return;
    }

    // Clear Turnstile error
    setNavbarTurnstileError('');
    
    try {
      const success = await userLogin({
        username: loginForm.username,
        password: loginForm.password,
        'cf-turnstile-response': navbarTurnstileToken
      });
      
      if (success) {
        setLoginFormOpen(false);
        setLoginForm({
          username: '',
          password: '',
          rememberMe: false
        });
        // Reset Turnstile state
        setShowNavbarTurnstile(false);
        setNavbarTurnstileToken('');
        setNavbarTurnstileError('');
      }
    } catch (err) {
      console.error('Login error:', err);
          // If Turnstile error, refresh Turnstile
    if (userAuthError && (userAuthError.includes('verification') || userAuthError.includes('Security'))) {
      setNavbarTurnstileError(userAuthError);
      setNavbarTurnstileToken('');
      }
      // Error is already handled by context
    }
  };

  // Handle logout
  const handleLogout = async () => {
    await userLogout();
  };

  // Handle Google login success
  const handleGoogleLoginSuccess = async (credentialResponse) => {
    try {
      const success = await loginWithGoogle(credentialResponse);
      if (success) {
        setLoginFormOpen(false);
      }
    } catch (err) {
      console.error('Google login error:', err);
    }
  };

  // Handle Google login error
  const handleGoogleLoginError = () => {
    console.error('Google login failed');
  };

  // State for banner customization
  const [headerContent, setHeaderContent] = useState({
    leftContent: 'GROW YOUR SALES ONLINE! START SELLING LIQUOR ON YOUR OWN WEBSITE TODAY',
    rightTextBefore: 'PRICES AND OTHER OPTIONS ARE AVAILABLE AT',
    rightLinkText: 'LIQUORONLINE.CA/PRICING',
    rightLinkURL: 'https://liquoronline.ca/pricing/'
  });
  
  // State for logo customization
  const [logoContent, setLogoContent] = useState({
    logoType: 'image',
    imageUrl: null,
    textLogo: 'LIQUOR ONLINE'
  });

  // Fetch customization data for the logo
  const fetchLogoCustomization = useCallback(async () => {
    try {
      console.log("Fetching logo customization...");
      const response = await fetch('/api/customizations/logo', {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      
      if (response.ok) {
        const data = await response.json();
        console.log("Received logo data:", data);
        if (data && data.content) {
          console.log("Setting logo content:", data.content);
          setLogoContent(prevContent => {
            const newContent = {
              logoType: data.content.logoType || prevContent.logoType,
              imageUrl: data.content.imageUrl || prevContent.imageUrl,
              textLogo: data.content.textLogo || prevContent.textLogo
            };
            console.log("New logo content:", newContent);
            return newContent;
          });
        }
      }
    } catch (error) {
      console.error('Error fetching logo customization:', error);
    }
  }, []);

  // Use localStorage to track when updates were made to logo customizations
  const [logoLastUpdate, setLogoLastUpdate] = useState(localStorage.getItem('logoLastUpdate') || Date.now().toString());
  
  // Check localStorage every second for logo updates
  useEffect(() => {
    const checkForLogoUpdates = () => {
      const storedLastUpdate = localStorage.getItem('logoLastUpdate');
      if (storedLastUpdate && storedLastUpdate !== logoLastUpdate) {
        console.log(`Detected logo update in localStorage: ${storedLastUpdate} vs ${logoLastUpdate}`);
        setLogoLastUpdate(storedLastUpdate);
        fetchLogoCustomization();
      }
    };
    
    const interval = setInterval(checkForLogoUpdates, 1000);
    return () => clearInterval(interval);
  }, [logoLastUpdate, fetchLogoCustomization]);

  // Add a single dedicated function to handle logo customization updates
  const updateLogoContent = useCallback(() => {
    console.log("Updating logo content due to event");
    fetchLogoCustomization();
  }, [fetchLogoCustomization]);

  // Fetch customization data for the header banner
  const fetchHeaderCustomization = useCallback(async () => {
    try {
      console.log("Fetching header customization...");
      const response = await fetch('/api/customizations/header', {
        // Add cache-busting query parameter
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      });
      if (response.ok) {
        const data = await response.json();
        console.log("Received header data:", data);
        if (data && data.content) {
          console.log("Setting header content:", data.content);
          setHeaderContent(prevContent => {
            const newContent = {
              leftContent: data.content.leftContent || prevContent.leftContent,
              rightTextBefore: data.content.rightTextBefore || prevContent.rightTextBefore,
              rightLinkText: data.content.rightLinkText || prevContent.rightLinkText,
              rightLinkURL: data.content.rightLinkURL || prevContent.rightLinkURL
            };
            console.log("New header content:", newContent);
            return newContent;
          });
        }
      }
    } catch (error) {
      console.error('Error fetching header customization:', error);
    }
  }, []);

  // Use localStorage to track when updates were made to customizations
  const [lastUpdate, setLastUpdate] = useState(localStorage.getItem('headerLastUpdate') || Date.now().toString());
  
  // Check localStorage every second for updates
  useEffect(() => {
    const checkForUpdates = () => {
      const storedLastUpdate = localStorage.getItem('headerLastUpdate');
      if (storedLastUpdate && storedLastUpdate !== lastUpdate) {
        console.log(`Detected header update in localStorage: ${storedLastUpdate} vs ${lastUpdate}`);
        setLastUpdate(storedLastUpdate);
        fetchHeaderCustomization();
      }
    };
    
    const interval = setInterval(checkForUpdates, 1000);
    return () => clearInterval(interval);
  }, [lastUpdate, fetchHeaderCustomization]);

  // Add a single dedicated function to handle customization updates
  const updateHeaderContent = useCallback(() => {
    console.log("Updating header content due to event");
    fetchHeaderCustomization();
  }, [fetchHeaderCustomization]);

  useEffect(() => {
    // Initial fetch for both header and logo
    fetchHeaderCustomization();
    fetchLogoCustomization();
    
    // Add event listener for visibilitychange to refresh data when tab gets focus
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        console.log("Page became visible, updating content");
        updateHeaderContent();
        updateLogoContent();
      }
    };
    
    // Add event listener for custom event
    const handleCustomizationUpdate = (event) => {
      console.log("Received customizationUpdate event", event?.detail?.section);
      updateHeaderContent();
      updateLogoContent();
    };
    
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('customizationUpdate', handleCustomizationUpdate);
    
    // Cleanup
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('customizationUpdate', handleCustomizationUpdate);
    };
  }, [updateHeaderContent, updateLogoContent]);

  // Update the submenu positioning code to handle mouse movement better
  useEffect(() => {
    // Set up specific elements to detect mouse exit on the sides of dropdown menus
    const setupHorizontalCloseDetection = () => {
      // Remove any existing close triggers first
      document.querySelectorAll('.submenu-close-trigger').forEach(el => el.remove());
      
      const dropdowns = [
        winesDropdownRef.current,
        spiritsDropdownRef.current, 
        beerDropdownRef.current,
        specialDropdownRef.current
      ].filter(Boolean);
      
      dropdowns.forEach((dropdown, index) => {
        const dropdownId = `nav-dropdown-${index}`;
        dropdown.id = dropdownId;
        
        // Create left and right side detectors
        const leftTrigger = document.createElement('div');
        leftTrigger.className = 'submenu-close-trigger submenu-left-trigger';
        leftTrigger.id = `${dropdownId}-left-trigger`;
        leftTrigger.style.cssText = 'position: fixed; width: 100px; z-index: 999; opacity: 0; pointer-events: none;';
        
        const rightTrigger = document.createElement('div');
        rightTrigger.className = 'submenu-close-trigger submenu-right-trigger';
        rightTrigger.id = `${dropdownId}-right-trigger`;
        rightTrigger.style.cssText = 'position: fixed; width: 100px; z-index: 999; opacity: 0; pointer-events: none;';
        
        // Add to the document
        document.body.appendChild(leftTrigger);
        document.body.appendChild(rightTrigger);
        
        // Add mouseenter event handlers to close submenu
        leftTrigger.addEventListener('mouseenter', () => {
          dropdown.classList.remove('hover');
          dropdown.classList.remove('fixed-submenu');
          leftTrigger.style.pointerEvents = 'none';
          rightTrigger.style.pointerEvents = 'none';
        });
        
        rightTrigger.addEventListener('mouseenter', () => {
          dropdown.classList.remove('hover');
          dropdown.classList.remove('fixed-submenu');
          leftTrigger.style.pointerEvents = 'none';
          rightTrigger.style.pointerEvents = 'none';
        });
      });
    };
    
    // Call setup function on load
    setupHorizontalCloseDetection();
    
    const handleScroll = () => {
      // Handle only on desktop
      if (window.innerWidth < 768) return;
      
      // Skip if any of the refs aren't available yet
      if (!navbarRef.current || !winesDropdownRef.current || !spiritsDropdownRef.current || 
          !beerDropdownRef.current || !specialDropdownRef.current) return;
      
      const dropdowns = [
        winesDropdownRef.current,
        spiritsDropdownRef.current,
        beerDropdownRef.current,
        specialDropdownRef.current
      ];
      
      const navbarRect = navbarRef.current.getBoundingClientRect();
      
      dropdowns.forEach((dropdown, index) => {
        const dropdownRect = dropdown.getBoundingClientRect();
        
        if (dropdown.classList.contains('hover')) {
          const megaMenu = dropdown.querySelector('.mega-menu');
          if (megaMenu) {
            megaMenu.style.top = `${dropdownRect.bottom}px`;
            dropdown.classList.add('fixed-submenu');
            
            // Position the left and right triggers when menu is open
            const container = megaMenu.querySelector('.container');
            if (container) {
              const containerRect = container.getBoundingClientRect();
              const dropdownId = dropdown.id || `nav-dropdown-${index}`;
              
              const leftTrigger = document.getElementById(`${dropdownId}-left-trigger`);
              const rightTrigger = document.getElementById(`${dropdownId}-right-trigger`);
              
              if (leftTrigger && rightTrigger) {
                // Position and size the triggers
                const triggerStyles = {
                  top: `${dropdownRect.top}px`,
                  height: `${containerRect.bottom - dropdownRect.top}px`,
                  pointerEvents: 'auto'
                };
                
                // Left trigger position
                leftTrigger.style.top = triggerStyles.top;
                leftTrigger.style.height = triggerStyles.height;
                leftTrigger.style.right = `${window.innerWidth - containerRect.left + 5}px`; 
                leftTrigger.style.pointerEvents = triggerStyles.pointerEvents;
                
                // Right trigger position
                rightTrigger.style.top = triggerStyles.top;
                rightTrigger.style.height = triggerStyles.height;
                rightTrigger.style.left = `${containerRect.right + 5}px`;
                rightTrigger.style.pointerEvents = triggerStyles.pointerEvents;
              }
            }
          }
        } else {
          dropdown.classList.remove('fixed-submenu');
          
          // Disable triggers when menu is closed
          const dropdownId = dropdown.id || `nav-dropdown-${index}`;
          const leftTrigger = document.getElementById(`${dropdownId}-left-trigger`);
          const rightTrigger = document.getElementById(`${dropdownId}-right-trigger`);
          
          if (leftTrigger) leftTrigger.style.pointerEvents = 'none';
          if (rightTrigger) rightTrigger.style.pointerEvents = 'none';
        }
      });
    };
    
    // Track hover state on dropdowns
    const dropdowns = [
      winesDropdownRef.current,
      spiritsDropdownRef.current,
      beerDropdownRef.current,
      specialDropdownRef.current
    ].filter(Boolean);
    
    const mouseEnterHandler = (e) => {
      e.currentTarget.classList.add('hover');
      handleScroll(); // Update position immediately on hover
    };
    
    const mouseLeaveHandler = (e) => {
      // Only close if the relatedTarget (element being entered) is not a submenu element
      const relatedTarget = e.relatedTarget;
      const isEnteringSubmenu = relatedTarget && (
        relatedTarget.classList.contains('mega-menu') || 
        relatedTarget.closest('.mega-menu')
      );
      
      if (!isEnteringSubmenu) {
        e.currentTarget.classList.remove('hover');
      }
    };
    
    dropdowns.forEach(dropdown => {
      dropdown.addEventListener('mouseenter', mouseEnterHandler);
      dropdown.addEventListener('mouseleave', mouseLeaveHandler);
    });
    
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleScroll);
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
      
      dropdowns.forEach(dropdown => {
        dropdown.removeEventListener('mouseenter', mouseEnterHandler);
        dropdown.removeEventListener('mouseleave', mouseLeaveHandler);
      });
      
      // Clean up the triggers
      document.querySelectorAll('.submenu-close-trigger').forEach(el => el.remove());
    };
  }, []);

  return (
    <header ref={navbarRef} className="bg-white z-50 top-0 shadow-lg text-[14px]">
      {/* Main Navigation */}
      <div className="container-fluid mx-auto px-2 sm:px-2 md:px-3 lg:px-6 py-1 md:py-1 lg:py-3">
        <div className="flex justify-between items-center py-2 md:py-2 lg:py-3">
          {/* Logo */}
          <div className="flex-shrink-0 max-w-[160px] sm:max-w-[120px] md:max-w-[120px] lg:max-w-none">
            <Link to="/" className="block">
              {logoContent.logoType === 'image' ? (
                <img 
                  src={logoContent.imageUrl || logoGif} 
                  alt="Liquor Online company logo" 
                  className="h-7 w-auto sm:h-6 md:h-6 lg:h-10 object-contain" 
                />
              ) : (
                <span className="text-lg sm:text-sm md:text-md lg:text-2xl font-bold font-serif">
                  {logoContent.textLogo || 'LIQUOR ONLINE'}
                </span>
              )}
            </Link>
          </div>

          {/* Navigation - Desktop */}
          <nav className="hidden md:flex items-center md:ml-4 lg:ml-8">
            <ul className="flex md:space-x-4 lg:space-x-10">
              <li>
                <Link to="/" className="font-serif uppercase text-black transition-colors flex items-center text-xs md:text-xs lg:text-[14px]">
                  <span className={`nav-item font-normal ${location.pathname === '/' ? 'active' : ''}`}>HOME</span>
                </Link>
              </li>
              <li className="relative group dropdown" ref={winesDropdownRef}>
                <Link 
                  to="/shop?category=wine" 
                  className="font-serif uppercase text-black transition-colors flex items-center text-xs md:text-xs lg: lg:text-[14px]"
                  onClick={(e) => handleNavLinkClick(e, winesDropdownRef)}
                >
                  <span className={`nav-item font-normal ${location.pathname.includes('/shop') && location.search.includes('category=wine') ? 'active' : ''}`}>WINES</span>
                  <svg className="w-3 h-3 md:w-3 md:h-3 lg:w-4 lg:h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </Link>
                <div className="mega-menu">
                  <div className="container bg-white shadow-lg py-6 z-50 border-t-2 border-b-2 border-gray-100 flex justify-center">
                    <div>
                      <h3>TYPES</h3>
                      <ul>
                        {wineTypes && wineTypes.length > 0 ? (
                          wineTypes
                            // Sort alphabetically just like shop page
                            .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                            .slice(0, 20)
                            .map((type, index) => (
                              <li key={index}>
                                <Link 
                                  to={`/shop?category=wine&type=${encodeURIComponent(type.toLowerCase())}`}
                                  onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                                >
                                  {type.toLowerCase()}
                                </Link>
                              </li>
                            ))
                        ) : (
                          // Fallback for when no types are loaded
                          <>
                            <li><Link to="/shop?category=wine&type=red" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>red wines</Link></li>
                            <li><Link to="/shop?category=wine&type=white" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>white wines</Link></li>
                            <li><Link to="/shop?category=wine&type=sparkling" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>sparkling</Link></li>
                            <li><Link to="/shop?category=wine&type=rose" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>rose</Link></li>
                            <li><Link to="/shop?category=wine&type=champagne" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>champagne</Link></li>
                            <li><Link to="/shop?category=wine&type=sake" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>sake</Link></li>
                            <li><Link to="/shop?category=wine&type=port" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>port</Link></li>
                          </>
                        )}
                        <li><Link to="/shop?category=wine" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>shop all types</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h3>VARIETALS</h3>
                      <ul>
                        {wineVarietals && wineVarietals.length > 0 ? (
                          wineVarietals
                            .filter(varietal => varietal && varietal.trim() !== '')
                            .slice(0, 15) 
                            .map((varietal, index) => (
                              <li key={index}>
                                <Link 
                                  to={`/shop?category=wine&varietal=${encodeURIComponent(varietal.toLowerCase())}`}
                                  onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                                >
                                  {varietal.toLowerCase()}
                                </Link>
                              </li>
                            ))
                        ) : (
                          // Fallback for when no varietals are loaded
                          <>
                            <li><Link to="/shop?category=wine&varietal=cabernet" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>cabernet sauvignon</Link></li>
                            <li><Link to="/shop?category=wine&varietal=malbec" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>malbec</Link></li>
                            <li><Link to="/shop?category=wine&varietal=merlot" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>merlot</Link></li>
                            <li><Link to="/shop?category=wine&varietal=shiraz" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>shiraz</Link></li>
                            <li><Link to="/shop?category=wine&varietal=pinot-noir" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>pinot noir</Link></li>
                            <li><Link to="/shop?category=wine&varietal=chardonnay" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>chardonnay</Link></li>
                            <li><Link to="/shop?category=wine&varietal=sauvignon-blanc" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>sauvignon blanc</Link></li>
                          </>
                        )}
                        <li><Link to="/shop?category=wine" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>shop all varietals</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h3>BRANDS</h3>
                      <ul>
                        {wineBrands && wineBrands.length > 0 ? (
                          wineBrands
                            .filter(brand => brand && brand.trim() !== '')
                            .slice(0, 15)
                            .map((brand, index) => (
                              <li key={index}>
                                <Link 
                                  to={`/shop?category=wine&brand=${encodeURIComponent(brand.toLowerCase())}`}
                                  onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                                >
                                  {brand.toLowerCase()}
                                </Link>
                              </li>
                            ))
                        ) : (
                          // Fallback for when no brands are loaded
                          <>
                            <li><Link to="/shop?category=wine&brand=josh-cellars" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>josh cellars</Link></li>
                            <li><Link to="/shop?category=wine&brand=barefoot" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>barefoot</Link></li>
                            <li><Link to="/shop?category=wine&brand=yellow-tail" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>yellow tail</Link></li>
                            <li><Link to="/shop?category=wine&brand=kendall-jackson" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>kendall jackson</Link></li>
                            <li><Link to="/shop?category=wine&brand=robert-mondavi" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>robert mondavi</Link></li>
                          </>
                        )}
                        <li><Link to="/shop?category=wine" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>shop all brands</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h3>COUNTRY</h3>
                      <ul>
                        {wineCountries && wineCountries.length > 0 ? (
                          wineCountries
                            .filter(country => country && country.trim() !== '')
                            .slice(0, 13)
                            .map((country, index) => (
                              <li key={index}>
                                <Link 
                                  to={`/shop?category=wine&country=${encodeURIComponent(country.toLowerCase())}`}
                                  onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                                >
                                  {country.toLowerCase()}
                                </Link>
                              </li>
                            ))
                        ) : (
                          // Fallback for when no countries are loaded
                          <>
                            <li><Link to="/shop?category=wine&country=united-states" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>united states</Link></li>
                            <li><Link to="/shop?category=wine&country=france" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>france</Link></li>
                            <li><Link to="/shop?category=wine&country=italy" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>italy</Link></li>
                            <li><Link to="/shop?category=wine&country=spain" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>spain</Link></li>
                            <li><Link to="/shop?category=wine&country=australia" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>australia</Link></li>
                          </>
                        )}
                        <li><Link to="/shop?category=wine" onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}>shop all countries</Link></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
              <li className="relative group dropdown" ref={spiritsDropdownRef}>
                <Link 
                  to="/shop?category=spirits" 
                  className="font-serif uppercase text-black transition-colors flex items-center text-xs md:text-xs  lg:text-[14px]"
                  onClick={(e) => handleNavLinkClick(e, spiritsDropdownRef)}
                >
                  <span className={`nav-item font-normal ${location.pathname.includes('/shop') && location.search.includes('category=spirits') ? 'active' : ''}`}>SPIRITS</span>
                  <svg className="w-3 h-3 md:w-3 md:h-3 lg:w-4 lg:h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </Link>
                <div className="mega-menu">
                  <div className="container bg-white shadow-lg py-6 z-50 border-t-2 border-b-2 border-gray-100 flex justify-center">
                    <div>
                      <h3>TYPES</h3>
                      <ul>
                        {spiritTypes && spiritTypes.length > 0 ? (
                          spiritTypes
                            // Sort alphabetically just like shop page
                            .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                            .slice(0, 20)
                            .map((type, index) => (
                              <li key={index}>
                                <Link 
                                  to={`/shop?category=spirits&type=${encodeURIComponent(type.toLowerCase())}`}
                                  onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                                >
                                  {type.toLowerCase()}
                                </Link>
                              </li>
                            ))
                        ) : (
                          <>
                            <li><Link to="/shop?category=spirits&type=whiskey" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>whiskey</Link></li>
                            <li><Link to="/shop?category=spirits&type=vodka" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>vodka</Link></li>
                            <li><Link to="/shop?category=spirits&type=gin" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>gin</Link></li>
                            <li><Link to="/shop?category=spirits&type=rum" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>rum</Link></li>
                            <li><Link to="/shop?category=spirits&type=tequila" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>tequila</Link></li>
                            <li><Link to="/shop?category=spirits&type=cognac" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>cognac</Link></li>
                          </>
                        )}
                        <li><Link to="/shop?category=spirits" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>shop all types</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h3>BRANDS</h3>
                      <ul>
                        {spiritBrands && spiritBrands.length > 0 ? (
                          spiritBrands
                            .filter(brand => brand && brand.trim() !== '')
                            .slice(0, 15)
                            .map((brand, index) => (
                              <li key={index}>
                                <Link 
                                  to={`/shop?category=spirits&brand=${encodeURIComponent(brand.toLowerCase())}`}
                                  onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                                >
                                  {brand.toLowerCase()}
                                </Link>
                              </li>
                            ))
                        ) : (
                          // Fallback for when no brands are loaded
                          <>
                            <li><Link to="/shop?category=spirits&brand=johnnie-walker" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>johnnie walker</Link></li>
                            <li><Link to="/shop?category=spirits&brand=jack-daniels" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>jack daniel's</Link></li>
                            <li><Link to="/shop?category=spirits&brand=absolut" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>absolut</Link></li>
                            <li><Link to="/shop?category=spirits&brand=grey-goose" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>grey goose</Link></li>
                            <li><Link to="/shop?category=spirits&brand=bacardi" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>bacardi</Link></li>
                            <li><Link to="/shop?category=spirits&brand=hennessy" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>hennessy</Link></li>
                          </>
                        )}
                        <li><Link to="/shop?category=spirits" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>shop all brands</Link></li>
                      </ul>
                    </div>
                    <div>
                      <h3>COUNTRY</h3>
                      <ul>
                        {spiritCountries && spiritCountries.length > 0 ? (
                          spiritCountries
                            .filter(country => country && country.trim() !== '')
                            .slice(0, 15)
                            .map((country, index) => (
                              <li key={index}>
                                <Link 
                                  to={`/shop?category=spirits&country=${encodeURIComponent(country.toLowerCase())}`}
                                  onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                                >
                                  {country.toLowerCase()}
                                </Link>
                              </li>
                            ))
                        ) : (
                          // Fallback for when no countries are loaded
                          <>
                            <li><Link to="/shop?category=spirits&country=scotland" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>scotland</Link></li>
                            <li><Link to="/shop?category=spirits&country=united-states" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>united states</Link></li>
                            <li><Link to="/shop?category=spirits&country=mexico" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>mexico</Link></li>
                            <li><Link to="/shop?category=spirits&country=japan" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>japan</Link></li>
                            <li><Link to="/shop?category=spirits&country=france" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>france</Link></li>
                          </>
                        )}
                        <li><Link to="/shop?category=spirits" onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}>shop all countries</Link></li>
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
              <li className="relative group dropdown" ref={beerDropdownRef}>
                <Link 
                  to="/shop?category=beer" 
                  className="font-serif uppercase text-black transition-colors flex items-center text-xs md:text-xs  lg:text-[14px]"
                  onClick={(e) => handleNavLinkClick(e, beerDropdownRef)}
                >
                  <span className={`nav-item font-normal ${location.pathname.includes('/shop') && location.search.includes('category=beer') ? 'active' : ''}`}>BEER & MORE</span>
                  <svg className="w-3 h-3 md:w-3 md:h-3 lg:w-4 lg:h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </Link>
                <div className="mega-menu">
                  <div className="container bg-white shadow-lg py-6 z-50 border-t-2 border-b-2 border-gray-100 flex justify-center">
                    <div>
                      <h3>TYPES</h3>
                      <ul>
                        {beerTypes && beerTypes.length > 0 ? (
                          beerTypes
                            // Sort alphabetically just like shop page
                            .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                            .slice(0, 20)
                            .map((type, index) => {
                              // Get the correct category for this type
                              const categoryForType = window.beerTypesByCategory && window.beerTypesByCategory[type] 
                                ? window.beerTypesByCategory[type].toLowerCase() 
                                : 'beer';
                              
                              return (
                                <li key={index}>
                                  <Link 
                                    to={`/shop?category=${encodeURIComponent(categoryForType)}&type=${encodeURIComponent(type.toLowerCase())}`}
                                    onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                                  >
                                    {type.toLowerCase()}
                                  </Link>
                                </li>
                              );
                            })
                        ) : (
                          <>
                            <li>
                              <Link 
                                to="/shop?category=beer&type=lager" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                lager
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&type=ale" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                ale
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&type=stout" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                stout
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&type=ipa" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                ipa
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&type=cider" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                cider
                              </Link>
                            </li>
                          </>
                        )}
                        <li>
                          <Link 
                            to="/shop?category=beer" 
                            onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                          >
                            shop all types
                          </Link>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h3>BRANDS</h3>
                      <ul>
                        {beerBrands && beerBrands.length > 0 ? (
                          beerBrands
                            .filter(brand => brand && brand.trim() !== '')
                            .slice(0, 15)
                            .map((brand, index) => {
                              // Get the correct category for this brand
                              const categoryForBrand = window.beerBrandsByCategory && window.beerBrandsByCategory[brand] 
                                ? window.beerBrandsByCategory[brand].toLowerCase() 
                                : 'beer';
                                
                              return (
                                <li key={index}>
                                  <Link 
                                    to={`/shop?category=${encodeURIComponent(categoryForBrand)}&brand=${encodeURIComponent(brand.toLowerCase())}`}
                                    onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                                  >
                                    {brand.toLowerCase()}
                                  </Link>
                                </li>
                              );
                            })
                        ) : (
                          // Fallback for when no brands are loaded
                          <>
                            <li>
                              <Link 
                                to="/shop?category=beer&brand=corona" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                corona
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&brand=heineken" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                heineken
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&brand=budweiser" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                budweiser
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&brand=stella-artois" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                stella artois
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&brand=guinness" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                guinness
                              </Link>
                            </li>
                          </>
                        )}
                        <li>
                          <Link 
                            to="/shop?category=beer" 
                            onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                          >
                            shop all brands
                          </Link>
                        </li>
                      </ul>
                    </div>
                    <div>
                      <h3>COUNTRY</h3>
                      <ul>
                        {beerCountries && beerCountries.length > 0 ? (
                          beerCountries
                            .filter(country => country && country.trim() !== '')
                            .slice(0, 15)
                            .map((country, index) => {
                              // Get the correct category for this country
                              const categoryForCountry = window.beerCountriesByCategory && window.beerCountriesByCategory[country] 
                                ? window.beerCountriesByCategory[country].toLowerCase() 
                                : 'beer';
                                
                              return (
                                <li key={index}>
                                  <Link 
                                    to={`/shop?category=${encodeURIComponent(categoryForCountry)}&country=${encodeURIComponent(country.toLowerCase())}`}
                                    onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                                  >
                                    {country.toLowerCase()}
                                  </Link>
                                </li>
                              );
                            })
                        ) : (
                          // Fallback for when no countries are loaded
                          <>
                            <li>
                              <Link 
                                to="/shop?category=beer&country=germany" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                germany
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&country=belgium" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                belgium
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&country=united-states" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                united states
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&country=ireland" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                ireland
                              </Link>
                            </li>
                            <li>
                              <Link 
                                to="/shop?category=beer&country=mexico" 
                                onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                              >
                                mexico
                              </Link>
                            </li>
                          </>
                        )}
                        <li>
                          <Link 
                            to="/shop?category=beer" 
                            onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                          >
                            shop all countries
                          </Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
              <li className="relative group dropdown" ref={specialDropdownRef}>
                <Link 
                  to="/shop?special=limited-edition" 
                  className="font-serif uppercase text-black transition-colors flex items-center text-xs md:text-xs  lg:text-[14px]"
                  onClick={(e) => handleNavLinkClick(e, specialDropdownRef)}
                >
                  <span className={`nav-item font-normal ${location.pathname.includes('/shop') && location.search.includes('special=') ? 'active' : ''}`}>SPECIAL PRODUCTS</span>
                  <svg className="w-3 h-3 md:w-3 md:h-3 lg:w-4 lg:h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
                  </svg>
                </Link>
                <div className="mega-menu">
                  <div className="container bg-white shadow-lg py-6 z-50 border-t-2 border-b-2 border-gray-100 flex justify-center">
                    <div>
                      <h3>SPECIAL PRODUCTS</h3>
                      <ul>
                        <li>
                          <Link 
                            to="/shop?special=limited-edition" 
                            onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                          >
                            Limited Edition
                          </Link>
                        </li>
                        <li>
                          <Link 
                            to="/shop?special=rare-find" 
                            onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                          >
                            rare finds
                          </Link>
                        </li>
                        <li>
                          <Link 
                            to="/special-orders" 
                            onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                          >
                            special orders
                          </Link>
                        </li>
                        <li>
                          <Link 
                            to="/private-commercial" 
                            onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                          >
                            private & commercial
                          </Link>
                        </li>
                        <li>
                          <Link 
                            to="/free-draw" 
                            onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                          >
                            vip golf weekend
                          </Link>
                        </li>
                        <li>
                          <Link 
                            to="/shop?special=limited-edition" 
                            onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                          >
                            view all
                          </Link>
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </li>
            </ul>
          </nav>

          {/* Search & Icons */}
          <div className="flex items-center space-x-1 md:space-x-1 lg:space-x-4">
            {/* Account Icon - only show if neither admin, sales rep, nor user is authenticated */}
            {!isAdminAuthenticated && !isUserAuthenticated && !isSalesRepAuthenticated && (
              <div className="hidden md:block relative">
                <button 
                  onClick={toggleLoginForm}
                  className="login-trigger text-black p-1 hover:text-primary focus:outline-none"
                >
                  <span className="hidden md:hidden lg:inline text-black font-medium uppercase hover:text-[#c0a483] text-xs">Login/Register</span>
                  <UserIcon className="h-4 w-4 md:inline lg:hidden" />
                </button>
                
                {/* Login Form Popup */}
                {loginFormOpen && (
                  <div className="login-form absolute right-0 border-t-2 border-t-[#c0a483] top-full mt-2 w-96 bg-white shadow-lg z-50 border border-gray-200">
                    <div className="p-6">
                      <div className="flex justify-between border-b pb-4 mb-4">
                        <h2 className="text-xl font-serif text-black">Sign in</h2>
                        <Link to="/my-account" className="text-[#c0a483] hover:underline hover:text-black font-serif">
                          Create An Account
                        </Link>
                      </div>
                      
                      {userAuthError && (
                        <div className="mb-4 p-3 bg-red-100 border-l-4 border-red-500 text-red-700 font-medium">
                          <p className="flex items-start">
                            <ExclamationCircleIcon className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0" />
                            <span>{userAuthError}</span>
                          </p>
                        </div>
                      )}
                      
                      <form onSubmit={handleLoginSubmit} className="space-y-4">
                        <div className="space-y-2">
                          <label className="block text-gray-600">
                            Email address <span className="text-red-500">*</span>
                          </label>
                          <input 
                            type="text" 
                            name="username"
                            value={loginForm.username}
                            onChange={handleLoginFormChange}
                            placeholder="Your email address"
                            className="w-full p-3 border border-gray-300 focus:border-[#c0a483] focus:outline-none"
                            required
                            autoComplete="email"
                          />
                        </div>
                        
                        <div className="space-y-2">
                          <label className="block text-gray-600">
                            Password <span className="text-red-500">*</span>
                          </label>
                          <input 
                            type="password" 
                            name="password"
                            value={loginForm.password}
                            onChange={handleLoginFormChange}
                            placeholder="Password"
                            className="w-full p-3 border border-gray-300 focus:border-[#c0a483] focus:outline-none"
                            required
                            autoComplete="current-password"
                          />
                        </div>
                        
                        <div className="flex justify-between items-center">
                          <label className="flex items-center space-x-2 cursor-pointer">
                            <input 
                              type="checkbox" 
                              name="rememberMe"
                              checked={loginForm.rememberMe}
                              onChange={handleLoginFormChange}
                              className="w-4 h-4 text-[#c0a483]" 
                            />
                            <span className="text-gray-600">Remember me</span>
                          </label>
                          
                          {/* <Link to="/forgot-password" className="text-[#c0a483] hover:underline text-sm">
                            Lost your password?
                          </Link> */}
                        </div>
                        
                                          {/* Turnstile Component */}
                  <Turnstile
                    show={showNavbarTurnstile}
                    onCaptchaChange={setNavbarTurnstileToken}
                    error={navbarTurnstileError}
                  />
                        
                        <button
                          type="submit"
                          disabled={userAuthLoading}
                          className="w-full bg-black text-white py-3 uppercase font-serif transition-colors hover:bg-[#c0a483] disabled:bg-gray-400"
                        >
                          {userAuthLoading ? 'LOGGING IN...' : showNavbarTurnstile ? 'VERIFY & LOGIN' : 'LOGIN'}
                        </button>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            {/* Admin Dashboard link if admin is logged in */}
            {isAdminAuthenticated && (
              <div className="hidden md:block">
                <Link 
                  to="/admin/dashboard"
                  className="text-black p-1 navbar-icon"
                >
                  <UserIcon className="h-4 w-4 md:h-4 md:w-4 lg:h-5 lg:w-5" />
                </Link>
              </div>
            )}
            
            {/* Sales Rep Dashboard link if sales rep is logged in */}
            {isSalesRepAuthenticated && !isAdminAuthenticated && (
              <div className="hidden md:block">
                <Link 
                  to="/admin/orders"
                  className="text-black p-1 navbar-icon"
                >
                  <UserIcon className="h-4 w-4 md:h-4 md:w-4 lg:h-5 lg:w-5" />
                </Link>
              </div>
            )}
            
            {/* User account section if user is logged in */}
            {isUserAuthenticated && !isAdminAuthenticated && !isSalesRepAuthenticated && (
              <div className="hidden md:block relative">
                <div className="flex items-center">
                  <div className="relative profile-dropdown">
                    <button 
                      className="flex items-center text-black profile-trigger p-1 navbar-icon"
                      onClick={toggleProfileDropdown}
                      title={`Hello, ${user?.fullName || user?.username}`}
                    >
                      <UserIcon className="h-4 w-4 md:h-4 md:w-4 lg:h-5 lg:w-5 flex-shrink-0" />
                    </button>
                    
                    {profileDropdownOpen && (
                      <div className="absolute right-0 top-full mt-2 w-48 bg-white shadow-lg z-[100] border border-gray-200 rounded-md">
                        <div className="py-2">
                          <div className="px-4 py-2 border-b border-gray-100 mb-1">
                            <span className="block text-sm font-medium text-gray-900 truncate">Hello, {user?.username}</span>
                          </div>
                          <Link to="/notifications" className="block px-4 py-2 text-gray-800 hover:bg-gray-100" onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}>
                            My Notifications
                          </Link>
                          <Link to="/contact-info" className="block px-4 py-2 text-gray-800 hover:bg-gray-100" onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}>
                            Contact Information
                          </Link>
                          <button 
                            onClick={handleLogout}
                            className="block w-full text-left px-4 py-2 text-gray-800 hover:bg-gray-100"
                          >
                            Log Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {/* Notification Bell - only show for logged in users on desktop */}
            {isUserAuthenticated && !isAdminAuthenticated && !isSalesRepAuthenticated && (
              <div className="md:block">
                <Link to="/notifications" className="block text-black p-1 hover:text-[#c0a483] focus:outline-none relative navbar-icon" onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}>
                  <BellIcon className="h-4 w-4 md:h-4 md:w-4 lg:h-5 lg:w-5" />
                </Link>
              </div>
            )}

             {/* Search Icon */}
             <button onClick={toggleSearch} className="text-black p-1 hover:hover:text-[#c0a483] focus:outline-none search-trigger navbar-icon">
              <MagnifyingGlassIcon className="h-4 w-4 md:h-4 md:w-4 lg:h-5 lg:w-5" />
            </button>
            
            {/* Wishlist Icon - hide for admin and sales rep users */}
            {!isAdminAuthenticated && !isSalesRepAuthenticated && (
              <Link to="/wishlist" className="md:block text-black p-1 hover:hover:text-[#c0a483] focus:outline-none relative navbar-icon" onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}>
                <HeartIcon className="h-4 w-4 md:h-4 md:w-4 lg:h-5 lg:w-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#c0a483] text-white text-[10px] rounded-full h-3 w-3 md:h-4 md:w-4 lg:h-5 lg:w-5 flex items-center justify-center">
                    {wishlistCount}
                  </span>
                )}
              </Link>
            )}
            
            {/* Cart Icon - hide for admin and sales rep users */}
            {!isAdminAuthenticated && !isSalesRepAuthenticated && (
              <button onClick={toggleCart} className="text-black p-1 hover:hover:text-[#c0a483] focus:outline-none relative navbar-icon">
                <ShoppingCartIcon className="h-4 w-4 md:h-4 md:w-4 lg:h-5 lg:w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-[#c0a483] text-white text-[10px] rounded-full h-3 w-3 md:h-4 md:w-4 lg:h-5 lg:w-5 flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button 
                className="mobile-menu-button p-2 rounded-md text-gray-600 hover:text-gray-900 focus:outline-none flex items-center justify-center"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? (
                  <XMarkIcon className="h-6 w-6" />
                ) : (
                  <Bars3Icon className="h-6 w-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Green Section Below Navbar */}
      <div className="w-full bg-[#6c8d7f] text-white font-serif">
        <div className="container mx-auto flex flex-col md:flex-row justify-center items-center">
          <div className="w-full md:w-1/2 text-center md:text-right pr-0 md:pr-4 py-1 md:py-2">
            <p className="text-[10px] sm:text-xs md:text-xs lg:text-sm uppercase tracking-wider leading-relaxed font-normal">
              {headerContent.leftContent}
            </p>
          </div>
          <div className="hidden md:block h-12 w-px bg-white/30"></div>
          <div className="w-full md:w-1/2 text-center md:text-left pl-0 md:pl-4 py-1 md:py-2">
            <p className="text-[10px] sm:text-xs md:text-xs lg:text-sm uppercase tracking-wider leading-relaxed font-normal">
              <span className="header-right-text">{headerContent.rightTextBefore}</span>{' '}
              <a 
                target="_blank" 
                rel="noopener noreferrer" 
                href={headerContent.rightLinkURL}
                className="hover:text-[#c0a483] header-right-link"
              >
                {headerContent.rightLinkText}
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="mobile-menu fixed inset-0 z-50 bg-white bg-opacity-95 flex flex-col pt-16 px-6 overflow-y-auto">
          <div className="flex justify-end">
            <button
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 focus:outline-none"
              onClick={() => setMobileMenuOpen(false)}
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>
          <div className="py-4 space-y-6">
            {/* Wishlist and Notification links at the top for mobile */}
            {isUserAuthenticated && !isAdminAuthenticated && !isSalesRepAuthenticated && (
              <div className="flex items-center justify-center space-x-8 mb-4 pb-4 border-b border-gray-200">
                <Link 
                  to="/notifications" 
                  className="flex flex-col items-center text-gray-700 hover:text-[#c0a483]"
                  onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                >
                  <div className="relative">
                    <BellIcon className="h-6 w-6 text-[#c0a483]" />
                  </div>
                  <span className="mt-1 text-sm">Notifications</span>
                </Link>
                <Link 
                  to="/contact-info" 
                  className="flex flex-col items-center text-gray-700 hover:text-[#c0a483]"
                  onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                >
                  <div className="relative">
                    <EnvelopeIcon className="h-6 w-6 text-[#c0a483]" />
                  </div>
                  <span className="mt-1 text-sm">Contact Info</span>
                </Link>
                <Link 
                  to="/wishlist" 
                  className="flex flex-col items-center text-gray-700 hover:text-[#c0a483]"
                  onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                >
                  <div className="relative">
                    <HeartIcon className="h-6 w-6 text-[#c0a483]" />
                    {wishlistCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-[#c0a483] text-white text-[10px] rounded-full h-4 w-4 flex items-center justify-center">
                        {wishlistCount}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-sm">Wishlist</span>
                </Link>
              </div>
            )}
            
            {/* Account section */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('account')}
              >
                <div className="flex items-center space-x-2">
                  <UserIcon className="h-6 w-6 text-[#c0a483]" />
                  <span className="font-medium font-serif uppercase">Account</span>
                </div>
                {openSection === 'account' ? (
                  <ChevronUpIcon className="h-5 w-5 text-gray-500" />
                ) : (
                  <ChevronDownIcon className="h-5 w-5 text-gray-500" />
                )}
              </div>
              {openSection === 'account' && !isAdminAuthenticated && !isSalesRepAuthenticated && !isUserAuthenticated ? (
                <div className="space-y-3 pl-8 mt-4">
                  <Link 
                    to="/my-account" 
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                    onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                  >
                    Login
                  </Link>
                  <Link 
                    to="/register" 
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                    onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                  >
                    Sign Up
                  </Link>
                </div>
              ) 
              : openSection === 'account' && isAdminAuthenticated ? (
                <div className="space-y-3 pl-8 mt-4">
                  <Link 
                    to="/admin" 
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                    onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                  >
                    Admin Dashboard
                  </Link>
                </div>
              )
              : openSection === 'account' && isSalesRepAuthenticated ? (
                <div className="space-y-3 pl-8 mt-4">
                  <Link 
                    to="/admin/orders" 
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                    onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                  >
                    Sales Rep Dashboard
                  </Link>
                  <button 
                    onClick={() => {
                      salesRepLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                  >
                    Logout
                  </button>
                </div>
              )
              : openSection === 'account' && isUserAuthenticated ? (
                <div className="space-y-3 pl-8 mt-4">
                  <Link 
                    to="/notifications" 
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                    onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                  >
                    My Notifications
                  </Link>
                  <Link 
                    to="/contact-info" 
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                    onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                  >
                    Contact Information
                  </Link>
                  <Link 
                    to="/wishlist" 
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                    onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                  >
                    My Wishlist
                  </Link>
                  <button 
                    onClick={() => {
                      handleLogout();
                      setMobileMenuOpen(false);
                    }}
                    className="block py-1 text-gray-700 hover:text-[#c0a483]"
                  >
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
            
            {/* Main navigation links */}
            <ul className="space-y-4">
              <li>
                <Link 
                  to="/" 
                  className="block py-2 font-serif text-black uppercase transition-colors"
                  onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                >
                  <span className={`nav-item font-medium ${location.pathname === '/' ? 'active' : ''}`}>HOME</span>
                </Link>
              </li>
              <li className="border-b border-gray-200 pb-4">
                <div 
                  className="flex items-center justify-between cursor-pointer py-2"
                  onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                >
                  <span className="font-serif text-black uppercase transition-colors nav-item font-medium">WINES</span>
                  {openSection === 'wines' ? (
                    <ChevronUpIcon className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDownIcon className="h-5 w-5 text-gray-500" />
                  )}
                </div>
                {openSection === 'wines' && (
                  <div className="pl-4 mt-2 space-y-2">
                    {wineTypes && wineTypes.length > 0 ? (
                      wineTypes
                        .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                        .slice(0, 7)
                        .map((type, index) => (
                          <Link 
                            key={index}
                            to={`/shop?category=wine&type=${encodeURIComponent(type.toLowerCase())}`}
                            className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                            onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                          >
                            {type.toLowerCase()}
                          </Link>
                        ))
                    ) : (
                      <>
                        <Link 
                          to="/shop?category=wine&type=red"
                          className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                          onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                        >
                          Red Wines
                        </Link>
                        <Link 
                          to="/shop?category=wine&type=white"
                          className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                          onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                        >
                          White Wines
                        </Link>
                      </>
                    )}
                    <Link 
                      to="/shop?category=wine"
                      className="block py-1 font-medium text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, winesDropdownRef)}
                    >
                      Shop All Wines
                    </Link>
                  </div>
                )}
              </li>
              <li className="border-b border-gray-200 pb-4">
                <div 
                  className="flex items-center justify-between cursor-pointer py-2"
                  onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                >
                  <span className="font-serif text-black uppercase transition-colors nav-item font-medium">SPIRITS</span>
                  {openSection === 'spirits' ? (
                    <ChevronUpIcon className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDownIcon className="h-5 w-5 text-gray-500" />
                  )}
                </div>
                {openSection === 'spirits' && (
                  <div className="pl-4 mt-2 space-y-2">
                    {spiritTypes && spiritTypes.length > 0 ? (
                      spiritTypes
                        .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                        .slice(0, 7)
                        .map((type, index) => (
                          <Link 
                            key={index}
                            to={`/shop?category=spirits&type=${encodeURIComponent(type.toLowerCase())}`}
                            className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                            onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                          >
                            {type.toLowerCase()}
                          </Link>
                        ))
                    ) : (
                      <>
                        <Link 
                          to="/shop?category=spirits&type=whiskey"
                          className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                          onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                        >
                          Whiskey
                        </Link>
                        <Link 
                          to="/shop?category=spirits&type=vodka"
                          className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                          onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                        >
                          Vodka
                        </Link>
                      </>
                    )}
                    <Link 
                      to="/shop?category=spirits"
                      className="block py-1 font-medium text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, spiritsDropdownRef)}
                    >
                      Shop All Spirits
                    </Link>
                  </div>
                )}
              </li>
              <li className="border-b border-gray-200 pb-4">
                <div 
                  className="flex items-center justify-between cursor-pointer py-2"
                  onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                >
                  <span className="font-serif text-black uppercase transition-colors nav-item font-medium">BEER & MORE</span>
                  {openSection === 'beer' ? (
                    <ChevronUpIcon className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDownIcon className="h-5 w-5 text-gray-500" />
                  )}
                </div>
                {openSection === 'beer' && (
                  <div className="pl-4 mt-2 space-y-2">
                    {beerTypes && beerTypes.length > 0 ? (
                      beerTypes
                        .sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()))
                        .slice(0, 7)
                        .map((type, index) => (
                          <Link 
                            key={index}
                            to={`/shop?category=beer&type=${encodeURIComponent(type.toLowerCase())}`}
                            className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                            onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                          >
                            {type.toLowerCase()}
                          </Link>
                        ))
                    ) : (
                      <>
                        <Link 
                          to="/shop?category=beer&type=lager"
                          className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                          onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                        >
                          Lager
                        </Link>
                        <Link 
                          to="/shop?category=beer&type=ale"
                          className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                          onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                        >
                          Ale
                        </Link>
                      </>
                    )}
                    <Link 
                      to="/shop?category=beer"
                      className="block py-1 font-medium text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, beerDropdownRef)}
                    >
                      Shop All Beer
                    </Link>
                  </div>
                )}
              </li>
              <li className="border-b border-gray-200 pb-4">
                <div 
                  className="flex items-center justify-between cursor-pointer py-2"
                  onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                >
                  <span className="font-serif text-black uppercase transition-colors nav-item font-medium">SPECIAL PRODUCTS</span>
                  {openSection === 'special' ? (
                    <ChevronUpIcon className="h-5 w-5 text-gray-500" />
                  ) : (
                    <ChevronDownIcon className="h-5 w-5 text-gray-500" />
                  )}
                </div>
                {openSection === 'special' && (
                  <div className="pl-4 mt-2 space-y-2">
                    <Link 
                      to="/shop?special=limited-edition"
                      className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                    >
                      Limited Edition
                    </Link>
                    <Link 
                      to="/shop?special=rare-find"
                      className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                    >
                      Rare Finds
                    </Link>
                    <Link 
                      to="/special-orders"
                      className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                    >
                      Special Orders
                    </Link>
                    <Link 
                      to="/private-commercial"
                      className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                    >
                      Private & Commercial
                    </Link>
                    <Link 
                      to="/free-draw"
                      className="block py-1 text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                    >
                      VIP Golf Weekend
                    </Link>
                    <Link 
                      to="/shop?special=limited-edition"
                      className="block py-1 font-medium text-black hover:text-[#c0a483] transition-colors text-sm"
                      onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                    >
                      View All Special Products
                    </Link>
                  </div>
                )}
              </li>
            </ul>
          </div>
        </div>
      )}

      {/* Search Overlay */}
      {searchOpen && (
        <div className="relative">
          <div className="absolute right-0 top-[-55px] w-[400px] bg-white shadow-lg z-[61] search-dropdown border border-gray-100 ">
            <div className="p-3">
              <form onSubmit={handleSearch} className="flex items-center relative">
                <div className="flex-grow relative">
                  <MagnifyingGlassIcon className="h-5 w-5 absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={handleSearchChange}
                    placeholder="Search by name, SKU, brand, etc..."
                    className="w-full py-2 pl-9 pr-3 border border-gray-200 rounded-sm focus:outline-none focus:ring-0 focus:border-gray-300"
                    autoFocus
                  />
                </div>
              </form>
              
              {/* Search Results */}
              {searchResults.length > 0 && (
                <div className="bg-white mt-3 max-h-[400px] overflow-auto">
                  <ul className="divide-y divide-gray-100">
                    {searchResults.map(product => (
                      <li key={product.id} className="py-3">
                        <Link 
                          to={`/product/${product.id}`}
                          className="flex items-center px-1"
                          onClick={(e) => handleDropdownLinkClick(e, specialDropdownRef)}
                        >
                          <div className="w-14 h-14 flex-shrink-0">
                            <img 
                              src={product.image} 
                              alt={product.name}
                              className="w-full h-full object-contain"
                            />
                          </div>
                          <div className="ml-4 flex-1">
                            <h3 className="text-sm font-medium text-gray-900 leading-tight">{product.name}</h3>
                            <p className="text-sm font-medium text-[#c0a483] mt-1">${(product.salePrice || product.price).toFixed(2)}</p>
                          </div>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mini Cart Sidebar */}
      <AnimatePresence>
        {cartOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 bg-black/50 z-50"
              onClick={toggleCart}
            />

            {/* Cart Panel */}
            <motion.div
              initial={{ opacity: 0, x: '100%' }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: '100%' }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-xl z-50 overflow-y-auto"
            >
              <div className="flex items-center justify-between p-4 border-b">
                <h2 className="text-lg font-medium font-serif">Your Cart ({cartCount})</h2>
                <button 
                  onClick={toggleCart}
                  className="text-gray-500 hover:text-black"
                >
                  <XMarkIcon className="h-6 w-6" />
                </button>
              </div>

              {cartItems.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-gray-500 mb-4">Your cart is empty</p>
                  <Link 
                    to="/shop"
                    onClick={toggleCart}
                    className="inline-block bg-[#c0a483] text-white py-2 px-4 hover:bg-black transition-colors font-serif"
                  >
                    Continue Shopping
                  </Link>
                </div>
              ) : (
                <>
                  <div className="divide-y divide-gray-100">
                    {cartItems.map((item) => (
                      <div key={item.productId} className="flex p-4 gap-4">
                        <img 
                          src={item.image} 
                          alt={item.name}
                          className="w-20 h-20 object-contain"
                        />
                        <div className="flex-1">
                          <h3 className="font-medium text-black">{item.name}</h3>
                          <div className="flex justify-between items-center mt-1">
                            <div className="flex items-center mt-2">
                              <button 
                                onClick={() => updateCartItemQuantity(item.productId, Math.max(1, item.quantity - 1))}
                                className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:bg-gray-100"
                              >
                                -
                              </button>
                              <span className="w-10 text-center">{item.quantity}</span>
                              <button 
                                onClick={() => updateCartItemQuantity(item.productId, item.quantity + 1)}
                                className="w-8 h-8 flex items-center justify-center border border-gray-300 hover:bg-gray-100"
                              >
                                +
                              </button>
                            </div>
                            <div className="text-right">
                              <div className="font-medium">${((item.salePrice || item.price) * item.quantity).toFixed(2)}</div>
                              <button 
                                onClick={() => removeFromCart(item.productId)}
                                className="text-xs text-[#c0a483] hover:underline mt-1">
                                Remove
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="p-4 border-t sticky bottom-0 bg-white">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-medium">Subtotal:</span>
                      <span className="font-medium text-lg">${subtotal.toFixed(2)}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <Link
                        to="/cart"
                        onClick={toggleCart}
                        className="border border-[#c0a483] text-[#c0a483] hover:bg-[#c0a483] hover:text-white py-2 text-center font-medium font-serif"
                      >
                        View Cart
                      </Link>
                      <Link
                        to="/checkout"
                        onClick={toggleCart}
                        className="bg-[#c0a483] text-white hover:bg-[#c0a483]/90 py-2 text-center font-medium font-serif"
                      >
                        Checkout
                      </Link>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
};

export default NavBar;
