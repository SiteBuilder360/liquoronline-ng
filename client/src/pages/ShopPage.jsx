import { useEffect, useState, useRef } from 'react';
import { useSearchParams, Link, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FunnelIcon, XMarkIcon, AdjustmentsHorizontalIcon, Squares2X2Icon, ListBulletIcon, ViewColumnsIcon } from '@heroicons/react/24/outline';
import { StarIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/solid';
import wineBanner from '../assets/images/LiquorOnlineWineBanner.jpg';
import ProductCard from '../components/product/ProductCard';
import OptimizedImage from '../components/common/OptimizedImage';
import { getFilters } from '../data/productLoader';
import { useProducts } from '../context/ProductContext';
import SEOHead from '../components/common/SEOHead';
import { generateCollectionSchema } from '../utils/seoHelpers';

// No need for mock product data since we're importing from productLoader

const ShopPage = () => {
  const [searchParams] = useSearchParams();
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [showFilters, setShowFilters] = useState(false);
  const [sortOrder, setSortOrder] = useState('default');
  const [viewMode, setViewMode] = useState('grid-3');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(12);
  const productsPerPage = itemsPerPage;

  // Search functionality for left sidebar
  const [sidebarSearchTerm, setSidebarSearchTerm] = useState('');
  const [sidebarSearchResults, setSidebarSearchResults] = useState([]);
  const [showSidebarSearchResults, setShowSidebarSearchResults] = useState(false);
  const sidebarSearchRef = useRef(null);
  
  // Use the ProductContext to get products
  const { products, loading, error } = useProducts();

  // Filter options
  const [typeOptions, setTypeOptions] = useState([]);
  const [colorOptions, setColorOptions] = useState([]);
  const [brandOptions, setBrandOptions] = useState([]);
  const [countryOptions, setCountryOptions] = useState([]);
  const [varietalOptions, setVarietalOptions] = useState([]);

  // Collapsible filter sections
  const [openSections, setOpenSections] = useState({
    categories: true,
    color: false,
    brands: false,
    type: false,
    country: false,
    varietal: false
  });

  // State for filters
  const [activeFilters, setActiveFilters] = useState({
    categories: [],
    brands: [],
    types: [],
    colors: [],
    countries: [],
    varietals: [],
    tags: []  // Add tags filter
  });

  // State for other filter-related UI
  const [specialFilter, setSpecialFilter] = useState(null);

  const toggleSection = (section) => {
    setOpenSections({
      ...openSections,
      [section]: !openSections[section]
    });
  };

  // Process URL parameters from navbar links
  useEffect(() => {
    if (!loading && products.length > 0) {
      const newFilters = {
        categories: [],
        brands: [],
        types: [],
        colors: [],
        countries: [],
        varietals: [],
        tags: []
      };

      // Get special parameter for special products first
      const special = searchParams.get('special');
      if (special) {
        // When setting a special filter, reset other filters
        setSpecialFilter(special);
        setActiveFilters(newFilters);
        
        // No need to process other filters when special filter is active
        return;
      } else {
        // Reset special filter if not in URL
        setSpecialFilter(null);
      }

      // Get category from URL
      const category = searchParams.get('category');
      if (category) {
        // Capitalize the first letter to match with filter format
        const formattedCategory = category.charAt(0).toUpperCase() + category.slice(1);
        newFilters.categories.push(formattedCategory);
      }

      // Get type from URL
      const type = searchParams.get('type');
      if (type) {
        // Capitalize the first letter to match with filter format
        const formattedType = type.charAt(0).toUpperCase() + type.slice(1);
        newFilters.types.push(formattedType);
      }

      // Get brand from URL
      const brand = searchParams.get('brand');
      if (brand) {
        // Find the matching brand with proper capitalization
        const matchedBrand = products
          .map(p => p.brand || p['tax:product_brand'])
          .filter(Boolean)
          .find(b => b.toLowerCase() === brand.toLowerCase());
        
        if (matchedBrand) {
          newFilters.brands.push(matchedBrand);
        }
      }

      // Get country from URL
      const country = searchParams.get('country');
      if (country) {
        // Find the matching country with proper capitalization
        const matchedCountry = products
          .map(p => p.country || p['tax:Country'])
          .filter(Boolean)
          .find(c => c.toLowerCase() === country.toLowerCase());
        
        if (matchedCountry) {
          newFilters.countries.push(matchedCountry);
        }
      }

      // Get varietal from URL
      const varietal = searchParams.get('varietal');
      if (varietal) {
        // Find the matching varietal with proper capitalization
        const matchedVarietal = products
          .map(p => p.varietal || p['tax:wine_varietal'])
          .filter(Boolean)
          .find(v => v.toLowerCase() === varietal.toLowerCase());
        
        if (matchedVarietal) {
          newFilters.varietals.push(matchedVarietal);
        }
      }

      // Get tag from URL
      const tag = searchParams.get('tag');
      if (tag) {
        // Add the tag to the filters
        newFilters.tags.push(tag.toUpperCase());
      }

      // Apply the collected filters only if we have any
      if (Object.values(newFilters).some(arr => arr.length > 0)) {
        setActiveFilters(newFilters);
      }
    }
  }, [searchParams, products, loading]);

  // Helper function to add a filter of any type
  const addFilter = (filterType, value) => {
    if (!activeFilters[filterType].includes(value)) {
      setActiveFilters({
        ...activeFilters,
        [filterType]: [...activeFilters[filterType], value]
      });
    }
  };

  // Helper function to remove a filter of any type
  const removeFilter = (filterType, value) => {
    setActiveFilters({
      ...activeFilters,
      [filterType]: activeFilters[filterType].filter(item => item !== value)
    });
  };

  // Helper function to clear all filters of a specific type
  const clearFilterType = (filterType) => {
    setActiveFilters({
      ...activeFilters,
      [filterType]: []
    });
  };

  // Helper function to reset all filters
  const resetAllFilters = () => {
    setActiveFilters({
      categories: [],
      brands: [],
      types: [],
      colors: [],
      countries: [],
      varietals: [],
      tags: []
    });
    setSpecialFilter(null);
  };

  // Helper function to check if a filter is active
  const isFilterActive = (filterType, value) => {
    return activeFilters[filterType].some(filter => 
      filter.toLowerCase() === value.toLowerCase()
    );
  };

  // Toggle a filter on/off
  const toggleFilter = (filterType, value) => {
    if (isFilterActive(filterType, value)) {
      // Remove using case-insensitive matching
      setActiveFilters({
        ...activeFilters,
        [filterType]: activeFilters[filterType].filter(filter => 
          filter.toLowerCase() !== value.toLowerCase()
        )
      });
    } else {
      addFilter(filterType, value);
    }
  };

  // Add state for filters
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [categoryCount, setCategoryCount] = useState({});

  useEffect(() => {
    const initFilters = async () => {
      try {
        const { categories: cats, brands: brnds } = await getFilters();
        console.log('Categories:', cats);
        setCategories(cats);
        setBrands(brnds);

        // Count products per category (improved counting)
        const catCounts = {};
        
        // First, get a count of all products
        const totalProducts = products.length;
        console.log('Total products:', totalProducts);
        
        // Get unique category values from products
        const allCategories = [...new Set(products
          .map(p => p.category || p['tax:product_cat'])
          .filter(Boolean)
        )];
        
        console.log('All unique categories from products:', allCategories);

        // Count products per category
        cats.forEach(cat => {
          // Special handling for Beer and Beer & More categories
          if (cat.toUpperCase() === 'BEER') {
            // For the Beer category, count products specifically with the BEER category
            catCounts[cat] = products.filter(p => {
              const category = p.category || p['tax:product_cat'];
              return category && category.toUpperCase() === 'BEER';
            }).length || products.filter(p => {
              // Use Beer & More products as fallback if no beer products exist
              const category = p.category || p['tax:product_cat'];
              return category && category.toUpperCase() === 'BEER & MORE';
            }).length;
          } else if (cat.toUpperCase() === 'BEER & MORE') {
            // Count both "Beer" and "Beer & More" products for the Beer & More category
            catCounts[cat] = products.filter(p => {
              const category = p.category || p['tax:product_cat'];
              return category && (category.toUpperCase() === 'BEER' || category.toUpperCase() === 'BEER & MORE');
            }).length;
          } else {
            // For all other categories, check for exact match as well as alternate tags
            const primaryCount = products.filter(p => {
              const category = p.category || p['tax:product_cat'];
              return category && category.toUpperCase() === cat.toUpperCase();
            }).length;
            
            // Check for products with this category in their tags
            const secondaryCount = products.filter(p => {
              if (p.tags && Array.isArray(p.tags)) {
                return p.tags.some(tag => tag.toUpperCase() === cat.toUpperCase());
              }
              if (p['tax:product_tag']) {
                const tagString = p['tax:product_tag'];
                const separator = tagString.includes(' | ') ? ' | ' : ',';
                const tags = tagString.split(separator).map(t => t.trim().toUpperCase());
                return tags.includes(cat.toUpperCase());
              }
              return false;
            }).length;
            
            // Use primary count, and if it's zero, try secondary count
            catCounts[cat] = primaryCount > 0 ? primaryCount : secondaryCount;
          }
        });
        
        // Log total products in categories for debugging
        const totalInCategories = Object.values(catCounts).reduce((sum, count) => sum + count, 0);
        console.log('Total products in categories:', totalInCategories);
        console.log('Category counts:', catCounts);
        
        setCategoryCount(catCounts);
      } catch (error) {
        console.error('Error loading filters:', error);
      }
    };

    if (products.length > 0) {
      initFilters();
    }
  }, [products]);

  useEffect(() => {
    // Set page title
    document.title = 'Shop | Liquor Online';

    // Start with all products
    console.log('Filtering products from:', products.length, 'total products');
    let filtered = [...products];
    
    // Apply special filters if active first
    if (specialFilter) {
      if (specialFilter === 'limited-edition') {
        filtered = filtered.filter(product => product.isLimitedEdition === true);
      } else if (specialFilter === 'rare-find') {
        filtered = filtered.filter(product => product.isSpecial === true);
      }
      console.log(`After applying ${specialFilter} filter:`, filtered.length);
    }

    // Apply category filters if any are active
    if (activeFilters.categories.length > 0) {
      filtered = filtered.filter(product => {
        const category = product.category || product['tax:product_cat'];
        
        // Special case for "Beer" category to also show "Beer & More" products when Beer has no products
        if (activeFilters.categories.includes('Beer')) {
          // For the Beer category, first check for exact matches
          const exactBeerMatches = filtered.some(p => {
            const pCategory = p.category || p['tax:product_cat'];
            return pCategory && pCategory.toUpperCase() === 'BEER';
          });
          
          // If there are no exact matches for BEER, show Beer & More products instead
          if (!exactBeerMatches && category && category.toUpperCase() === 'BEER & MORE') {
            return true;
          }
          
          // Otherwise, match on BEER specifically
          if (category && category.toUpperCase() === 'BEER') {
            return true;
          }
        }
        
        // Special case for "Beer & More" category to also show "Beer" products
        if (activeFilters.categories.includes('Beer & More') && 
            category && (category.toUpperCase() === 'BEER' || category.toUpperCase() === 'BEER & MORE')) {
          return true;
        }
        
        // For all other categories, apply normal filtering
        return category && activeFilters.categories.some(filter =>
          category.toUpperCase() === filter.toUpperCase()
        );
      });
      console.log('After applying category filters:', filtered.length);
    }

    // Apply brand filters if any are active
    if (activeFilters.brands.length > 0) {
      filtered = filtered.filter(product => {
        const brand = product.brand || product['tax:product_brand'];
        return brand && activeFilters.brands.some(filter =>
          brand.toUpperCase() === filter.toUpperCase()
        );
      });
      console.log('After applying brand filters:', filtered.length);
    }

    // Apply type filters if any are active
    if (activeFilters.types.length > 0) {
      filtered = filtered.filter(product => {
        const type = product.type || product['tax:type'];
        return type && activeFilters.types.some(filter =>
          type.toUpperCase() === filter.toUpperCase()
        );
      });
      console.log('After applying type filters:', filtered.length);
    }

    // Apply color filters if any are active
    if (activeFilters.colors.length > 0) {
      filtered = filtered.filter(product => {
        const color = product['attribute:pa_color'];
        return color && activeFilters.colors.some(filter =>
          color.toUpperCase() === filter.toUpperCase()
        );
      });
      console.log('After applying color filters:', filtered.length);
    }

    // Apply country filters if any are active
    if (activeFilters.countries.length > 0) {
      filtered = filtered.filter(product => {
        const country = product.country || product['tax:Country'];
        return country && activeFilters.countries.some(filter =>
          country.toUpperCase() === filter.toUpperCase()
        );
      });
      console.log('After applying country filters:', filtered.length);
    }

    // Apply varietal filters if any are active
    if (activeFilters.varietals.length > 0) {
      filtered = filtered.filter(product => {
        const varietal = product.varietal || product['tax:wine_varietal'];
        return varietal && activeFilters.varietals.some(filter =>
          varietal.toUpperCase() === filter.toUpperCase()
        );
      });
      console.log('After applying varietal filters:', filtered.length);
    }

    // Apply tag filters if any are active
    if (activeFilters.tags.length > 0) {
      filtered = filtered.filter(product => {
        // Process product tags from tax:product_tag string if available
        let productTags = [];
        
        if (product['tax:product_tag']) {
          const separator = product['tax:product_tag'].includes(' | ') ? ' | ' : ',';
          productTags = product['tax:product_tag'].split(separator).map(tag => tag.trim().toUpperCase());
        } else if (product.tags) {
          // Use pre-processed tags array if available
          productTags = product.tags.map(tag => tag.toUpperCase());
        } else {
          // Fallback to category and type as tags
          if (product.category) productTags.push(product.category.toUpperCase());
          if (product.type) productTags.push(product.type.toUpperCase());
        }
        
        // Check if any of the filter tags match any of the product tags
        return productTags.length > 0 && activeFilters.tags.some(filterTag => 
          productTags.includes(filterTag.toUpperCase())
        );
      });
      console.log('After applying tag filters:', filtered.length);
    }

    console.log('Final filtered products count:', filtered.length);

    // Get the base set of products for filter options calculation
    // If special filter is active, use the products already filtered by special type
    let baseProductsForFilters = specialFilter ? filtered : products;

    // Extract unique types
    const types = [...new Set(baseProductsForFilters.map(product => product.type || product['tax:type']).filter(Boolean))];
    setTypeOptions(types.map(type => ({
      name: type.charAt(0).toUpperCase() + type.slice(1),
      count: filtered.filter(p => (p.type || p['tax:type']) === type).length
    })));

    // Extract unique colors
    const colors = [...new Set(baseProductsForFilters.map(product => product['attribute:pa_color']).filter(Boolean))];
    console.log('Colors extracted from attribute:pa_color:', colors);
    setColorOptions(colors.map(color => ({
      name: color.charAt(0).toUpperCase() + color.slice(1).toLowerCase(),
      count: filtered.filter(p => p['attribute:pa_color'] === color).length
    })));

    // Extract unique brands
    const productBrands = [...new Set(baseProductsForFilters.map(product => product.brand || product['tax:product_brand']).filter(Boolean))];
    setBrandOptions(productBrands.map(brand => ({
      name: brand,
      count: filtered.filter(p => (p.brand || p['tax:product_brand']) === brand).length
    })));

    // Extract unique countries
    const countries = [...new Set(baseProductsForFilters.map(product => product.country || product['tax:Country']).filter(Boolean))];
    setCountryOptions(countries.map(country => ({
      name: country,
      count: filtered.filter(p => (p.country || p['tax:Country']) === country).length
    })));

    // Extract unique varietals
    const varietals = [...new Set(baseProductsForFilters.map(product => product.varietal || product['tax:wine_varietal']).filter(Boolean))];
    setVarietalOptions(varietals.map(varietal => ({
      name: varietal.charAt(0).toUpperCase() + varietal.slice(1).toLowerCase(),
      count: filtered.filter(p => (p.varietal || p['tax:wine_varietal']) === varietal).length
    })));

    // Apply sorting if needed
    if (sortOrder === 'price-low-high') {
      filtered.sort((a, b) => (a.price || a.regular_price) - (b.price || b.regular_price));
    } else if (sortOrder === 'price-high-low') {
      filtered.sort((a, b) => (b.price || b.regular_price) - (a.price || a.regular_price));
    } else if (sortOrder === 'name-a-z') {
      filtered.sort((a, b) => (a.name || a.post_title).localeCompare(b.name || b.post_title));
    } else if (sortOrder === 'name-z-a') {
      filtered.sort((a, b) => (b.name || b.post_title).localeCompare(a.name || a.post_title));
    }

    setFilteredProducts(filtered);
  }, [products, searchParams, activeFilters, sortOrder, specialFilter]);

  const handleSortChange = (e) => {
    setSortOrder(e.target.value);
  };

  const handleItemsPerPageChange = (e) => {
    setItemsPerPage(parseInt(e.target.value));
  };

  const toggleFilters = () => {
    setShowFilters(!showFilters);
  };

  // Calculate pagination
  const indexOfLastProduct = currentPage * productsPerPage;
  const indexOfFirstProduct = indexOfLastProduct - productsPerPage;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);
  const totalPages = Math.ceil(filteredProducts.length / productsPerPage);

  // Update page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeFilters]);

  // Update page when items per page changes
  useEffect(() => {
    setCurrentPage(1);
  }, [itemsPerPage]);

  // Count total active filters
  const totalActiveFilters = Object.values(activeFilters).reduce(
    (total, filterArray) => total + filterArray.length,
    0
  );

  // Add a function to handle view mode changes
  const handleViewModeChange = (mode) => {
    setViewMode(mode);
  };

  // Add function to handle page change with smooth scroll
  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  };

  // Lock scroll when filter panel is open
  useEffect(() => {
    if (showFilters) {
      document.body.classList.add('filters-open');
    } else {
      document.body.classList.remove('filters-open');
    }
    
    return () => {
      document.body.classList.remove('filters-open');
    };
  }, [showFilters]);

  // Handle sidebar search input changes
  const handleSidebarSearchChange = (e) => {
    const value = e.target.value;
    setSidebarSearchTerm(value);
    
    // If search term is empty, clear results
    if (!value.trim()) {
      setSidebarSearchResults([]);
      setShowSidebarSearchResults(false);
      return;
    }
    
    setShowSidebarSearchResults(true);
    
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
            (product.sku && product.sku.toLowerCase().includes(lowerCaseValue)) ||
            
            // Taxonomy fields
            (product.category && product.category.toLowerCase().includes(lowerCaseValue)) ||
            (product.brand && product.brand.toLowerCase().includes(lowerCaseValue)) ||
            (product.type && product.type.toLowerCase().includes(lowerCaseValue)) ||
            (product.country && product.country.toLowerCase().includes(lowerCaseValue)) ||
            
            // WooCommerce taxonomy fields
            (product['tax:product_cat'] && product['tax:product_cat'].toLowerCase().includes(lowerCaseValue)) ||
            (product['tax:product_brand'] && product['tax:product_brand'].toLowerCase().includes(lowerCaseValue)) ||
            (product['tax:type'] && product['tax:type'].toLowerCase().includes(lowerCaseValue)) ||
            (product['tax:Country'] && product['tax:Country'].toLowerCase().includes(lowerCaseValue)) ||
            
            // Tags
            (product.tags && product.tags.some(tag => tag.toLowerCase().includes(lowerCaseValue))) ||
            (product['tax:product_tag'] && product['tax:product_tag'].toLowerCase().includes(lowerCaseValue))
          );
        })
        .slice(0, 5); // Limit results to 5
      
      setSidebarSearchResults(filtered);
    }
  };

  // Navigate to product page when clicking a search result
  const handleSearchResultClick = (product) => {
    setSidebarSearchTerm('');
    setSidebarSearchResults([]);
    setShowSidebarSearchResults(false);
  };

  // Handle clicks outside search component
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (sidebarSearchRef.current && !sidebarSearchRef.current.contains(event.target)) {
        setShowSidebarSearchResults(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [sidebarSearchRef]);

  return (
    <div className="bg-white">
      <SEOHead
        title={`Shop ${activeFilters.categories.length > 0 ? activeFilters.categories.join(', ') + ' - ' : ''}Premium Liquor Online | Liquor Online`}
        description={`Shop premium ${activeFilters.categories.length > 0 ? activeFilters.categories.join(', ').toLowerCase() + ', ' : ''}wines, spirits, and beers online. ${filteredProducts.length} products available with fast delivery across Canada. Browse our extensive collection now.`}
        keywords={`shop liquor online, ${activeFilters.categories.join(', ')}, ${activeFilters.brands.join(', ')}, ${activeFilters.types.join(', ')}, premium alcohol delivery Canada`}
        url={`https://demo.liquoronline.ca/shop${location.search}`}
        type="website"
        structuredData={generateCollectionSchema(
          filteredProducts,
          `Liquor Online Shop${activeFilters.categories.length > 0 ? ' - ' + activeFilters.categories.join(', ') : ''}`,
          `Browse our collection of premium liquor, wines, and spirits. ${filteredProducts.length} products available.`,
          `https://demo.liquoronline.ca/shop${location.search}`
        )}
      />
      {/* Banner Section */}
      <div className="relative">
        <div
          className="relative h-[200px] md:h-[250px] w-full overflow-hidden bg-center bg-cover bg-no-repeat"
          style={{ backgroundImage: `url(${wineBanner})` }}
        >
          {/* Center text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center text-white z-10">
            <h1 className="text-4xl md:text-6xl font-bold mb-4">SHOP</h1>
            <div className="flex items-center text-sm">
              <Link to="/" className="hover:text-gray-300">Home</Link>
            <span className="mx-2">›</span>
              <span>Shop</span>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full mx-auto px-6 sm:px-10 md:px-12 lg:px-16 py-8">
        {/* Active Filters */}
        {/* {totalActiveFilters > 0 && ( */}
        {/* <div className="mb-6"> */}
        {/* <div className="flex flex-wrap gap-2 items-center"> */}
        {/* <span className="text-gray-600">Active filters:</span> */}

        {/* Category filters */}
        {/* {activeFilters.categories.map(filter => (
                <button
                  key={`category-${filter}`}
                  onClick={() => removeFilter('categories', filter)}
                  className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                >
                  {filter}
                  <XMarkIcon className="h-4 w-4 ml-1" />
                </button>
              ))} */}

        {/* Brand filters */}
        {/* {activeFilters.brands.map(filter => (
                <button
                  key={`brand-${filter}`}
                  onClick={() => removeFilter('brands', filter)}
                  className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                >
                  {filter}
                  <XMarkIcon className="h-4 w-4 ml-1" />
                </button>
              ))} */}

        {/* Type filters */}
        {/* {activeFilters.types.map(filter => (
                <button
                  key={`type-${filter}`}
                  onClick={() => removeFilter('types', filter)}
                  className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                >
                  {filter}
                  <XMarkIcon className="h-4 w-4 ml-1" />
                </button>
              ))} */}

        {/* Color filters */}
        {/* {activeFilters.colors.map(filter => (
            <button
                  key={`color-${filter}`}
                  onClick={() => removeFilter('colors', filter)}
                  className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                >
                  <span 
                    className="inline-block w-3 h-3 rounded-full mr-1" 
                    style={{
                      backgroundColor: filter.toLowerCase() === 'red' ? '#8B0000' :
                        filter.toLowerCase() === 'white' ? '#F5F5DC' :
                        filter.toLowerCase() === 'rosé' ? '#FFB6C1' : 
                        filter.toLowerCase() === 'orange' ? '#FFA500' : '#E5E7EB'
                    }}
                  ></span>
                  {filter}
                  <XMarkIcon className="h-4 w-4 ml-1" />
            </button>
              ))} */}

        {/* Country filters */}
        {/* {activeFilters.countries.map(filter => (
                <button 
                  key={`country-${filter}`}
                  onClick={() => removeFilter('countries', filter)}
                  className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                >
                  {filter}
                  <XMarkIcon className="h-4 w-4 ml-1" />
                </button>
              ))} */}

        {/* <button 
                onClick={resetAllFilters}
                className="text-primary text-sm hover:underline"
              >
                Clear all
              </button> */}
        {/* </div> */}
        {/* </div> */}
        {/* )} */}

        <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
          {/* Sidebar Filters - Desktop */}
          <div className="hidden lg:block w-72 flex-shrink-0">
            <h2 className="font-['Open_Sans',sans-serif] font-normal text-black text-[18px] mb-6">Search...</h2>
            <div className="mb-8 relative" ref={sidebarSearchRef}>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search"
                  value={sidebarSearchTerm}
                  onChange={handleSidebarSearchChange}
                  className="w-full border border-gray-500 px-4 py-1.5 h-9 mb-0 font-['Open_Sans',sans-serif] focus:outline-none focus:border-gray-700 focus:ring-0"
                />
                {sidebarSearchTerm && (
                  <button 
                    onClick={() => {
                      setSidebarSearchTerm('');
                      setSidebarSearchResults([]);
                      setShowSidebarSearchResults(false);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <XMarkIcon className="h-4 w-4" />
                  </button>
                )}
              </div>
              
              {showSidebarSearchResults && (
                <div className="absolute z-10 w-full bg-white border-l border-r border-b border-gray-300 shadow-md max-h-80 overflow-y-auto custom-scrollbar mt-0">
                  {sidebarSearchResults.length > 0 ? (
                    sidebarSearchResults.map((product) => (
                      <Link 
                        to={`/product/${product.id || product.sku}`} 
                        key={product.id || product.sku}
                        className="flex items-start p-3 border-b border-gray-100 hover:bg-gray-50"
                        onClick={() => handleSearchResultClick(product)}
                      >
                        <div className="w-12 h-12 flex-shrink-0 mr-3">
                          <OptimizedImage
                            src={product.image || (product.images && product.images.split(',')[0])}
                            alt={product.name || product.post_title}
                            className="max-w-[95%] max-h-[95%] w-auto h-auto object-contain mx-auto transition-transform group-hover:scale-105 relative z-10"
                            effect="blur"
                            placeholderSrc="/placeholder.png"
                          />
                        </div>
                        <div className="flex-1">
                          <p className="text-[#21759b] font-['Open_Sans',sans-serif] font-normal text-sm mb-0.5">
                            {product.name || product.post_title}
                          </p>
                          <p className="text-black font-['Open_Sans',sans-serif] font-normal text-xs">
                            SKU: {product.sku}
                          </p>
                          <p className="text-black font-['Open_Sans',sans-serif] font-normal text-xs mt-1.5">
                            ${(product.price || product.regular_price || 0).toFixed(2)}
                          </p>
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="p-4 text-center font-['Open_Sans',sans-serif] text-gray-500">
                      Nothing found
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Dynamic Categories */}
            <div className="mb-8">
              <h3 className="font-['Open_Sans',sans-serif] font-normal text-black text-[18px] border-b border-black pb-2 mb-6">Categories</h3>
              <div className="space-y-5 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                {categories.map(category => (
                  // Only display categories with products or if no filters are active
                  (categoryCount[category] > 0 || totalActiveFilters === 0) && (
                    <div key={category} className="flex items-center pl-1">
                      <input
                        type="checkbox"
                        id={`cat-${category.toLowerCase()}`}
                        className="w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                        checked={isFilterActive('categories', category)}
                        onChange={() => toggleFilter('categories', category)}
                      />
                      <label htmlFor={`cat-${category.toLowerCase()}`} className="cursor-pointer pl-4 font-['Open_Sans',sans-serif] font-normal text-[15px] leading-[20px] text-[#868686] hover:text-black truncate">
                        {category.toUpperCase()} <span className="text-[#c0a483] ml-1">{categoryCount[category] || 0}</span>
                      </label>
                    </div>
                  )
                ))}
              </div>
            </div>

            {/* Varietal - Only show when Wine category is selected */}
            {activeFilters.categories.some(category => category.toUpperCase() === 'WINE') && (
              <div className="mb-8">
                <h3
                  className="font-['Open_Sans',sans-serif] font-normal text-black text-[18px] border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                  onClick={() => toggleSection('varietal')}
                >
                  Varietal
                  <ChevronDownIcon className={`h-4 w-4 transition-transform ${openSections.varietal ? 'rotate-180' : ''}`} />
                </h3>
                {openSections.varietal && (
                  <div className="space-y-5 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                    {varietalOptions.map((varietal) => (
                      // Only display varietals with products or if no filters are active
                      (varietal.count > 0 || totalActiveFilters === 0) && (
                        <div key={varietal.name} className="flex items-center pl-1">
                          <input
                            type="checkbox"
                            id={`varietal-${varietal.name.toLowerCase().replace(/\s+/g, '-')}`}
                            className="w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                            checked={isFilterActive('varietals', varietal.name)}
                            onChange={() => toggleFilter('varietals', varietal.name)}
                          />
                          <label
                            htmlFor={`varietal-${varietal.name.toLowerCase().replace(/\s+/g, '-')}`}
                            className="cursor-pointer pl-4 font-['Open_Sans',sans-serif] font-normal text-[15px] leading-[20px] text-[#868686] hover:text-black"
                          >
                            {varietal.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{varietal.count}</span>
                          </label>
                        </div>
                      )
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Color */}
            {colorOptions.some(option => option.count > 0) || totalActiveFilters === 0 ? (
              <div className="mb-8">
                <h3
                  className="font-['Open_Sans',sans-serif] font-normal text-black text-[18px] border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                  onClick={() => toggleSection('color')}
                >
                  Color
                  <ChevronDownIcon className={`h-4 w-4 transition-transform ${openSections.color ? 'rotate-180' : ''}`} />
                </h3>
                {openSections.color && (
                  <div className="space-y-5 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                    {colorOptions.map((option) => (
                      // Only display colors with products or if no filters are active
                      (option.count > 0 || totalActiveFilters === 0) && (
                        <div key={option.name} className="flex items-center pl-1">
                          <input
                            type="checkbox"
                            id={`color-${option.name.toLowerCase()}`}
                            className="w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                            checked={isFilterActive('colors', option.name)}
                            onChange={() => toggleFilter('colors', option.name)}
                          />
                          <label
                            htmlFor={`color-${option.name.toLowerCase()}`}
                            className="cursor-pointer pl-4 font-['Open_Sans',sans-serif] font-normal text-[15px] leading-[20px] text-[#868686] hover:text-black flex items-center"
                          >
                            <span
                              className="inline-block w-3 h-3 rounded-full mr-2"
                              style={{
                                backgroundColor: option.name.toLowerCase() === 'red' ? '#8B0000' :
                                  option.name.toLowerCase() === 'white' ? '#F5F5DC' :
                                    option.name.toLowerCase() === 'rosé' ? '#FFB6C1' :
                                      option.name.toLowerCase() === 'orange' ? '#FFA500' : '#E5E7EB'
                              }}
                            ></span>
                            {option.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{option.count}</span>
                          </label>
                        </div>
                      )
                    ))}
                  </div>
                )}
              </div>
            ) : null}

            {/* Brands */}
            <div className="mb-8">
              <h3
                className="font-['Open_Sans',sans-serif] font-normal text-black text-[18px] border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('brands')}
              >
                Brands
                <ChevronDownIcon className={`h-4 w-4 transition-transform ${openSections.brands ? 'rotate-180' : ''}`} />
              </h3>
              {openSections.brands && (
                <div className="space-y-5 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                  {brandOptions.map((brand) => (
                    // Only display brands with products or if no filters are active
                    (brand.count > 0 || totalActiveFilters === 0) && (
                      <div key={brand.name} className="flex items-center pl-1">
                        <input
                          type="checkbox"
                          id={`brand-${brand.name.toLowerCase().replace(/\s+/g, '-')}`}
                          className="w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                          checked={isFilterActive('brands', brand.name)}
                          onChange={() => toggleFilter('brands', brand.name)}
                        />
                        <label
                          htmlFor={`brand-${brand.name.toLowerCase().replace(/\s+/g, '-')}`}
                          className="cursor-pointer pl-4 font-['Open_Sans',sans-serif] font-normal text-[15px] leading-[20px] text-[#868686] hover:text-black"
                        >
                          {brand.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{brand.count}</span>
                        </label>
                      </div>
                    )
                  ))}
                </div>
              )}
            </div>

            {/* Type */}
            <div className="mb-8">
              <h3
                className="font-['Open_Sans',sans-serif] font-normal text-black text-[18px] border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('type')}
              >
                Type
                <ChevronDownIcon className={`h-4 w-4 transition-transform ${openSections.type ? 'rotate-180' : ''}`} />
              </h3>
              {openSections.type && (
                <div className="space-y-5 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                  {typeOptions.map((option) => (
                    // Only display types with products or if no filters are active
                    (option.count > 0 || totalActiveFilters === 0) && (
                      <div key={option.name} className="flex items-center pl-1">
                        <input
                          type="checkbox"
                          id={`type-${option.name.toLowerCase()}`}
                          className="w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                          checked={isFilterActive('types', option.name)}
                          onChange={() => toggleFilter('types', option.name)}
                        />
                        <label
                          htmlFor={`type-${option.name.toLowerCase()}`}
                          className="cursor-pointer pl-4 font-['Open_Sans',sans-serif] font-normal text-[15px] leading-[20px] text-[#868686] hover:text-black"
                        >
                          {option.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{option.count}</span>
                        </label>
                      </div>
                    )
                  ))}
                </div>
              )}
            </div>

            {/* Country */}
            <div className="mb-8">
              <h3
                className="font-['Open_Sans',sans-serif] font-normal text-black text-[18px] border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                onClick={() => toggleSection('country')}
              >
                Country
                <ChevronDownIcon className={`h-4 w-4 transition-transform ${openSections.country ? 'rotate-180' : ''}`} />
              </h3>
              {openSections.country && (
                <div className="space-y-5 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                  {countryOptions.map((country) => (
                    // Only display countries with products or if no filters are active
                    (country.count > 0 || totalActiveFilters === 0) && (
                      <div key={country.name} className="flex items-center pl-1">
                        <input
                          type="checkbox"
                          id={`country-${country.name.toLowerCase().replace(/\s+/g, '-')}`}
                          className="w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                          checked={isFilterActive('countries', country.name)}
                          onChange={() => toggleFilter('countries', country.name)}
                        />
                        <label
                          htmlFor={`country-${country.name.toLowerCase().replace(/\s+/g, '-')}`}
                          className="cursor-pointer pl-4 font-['Open_Sans',sans-serif] font-normal text-[15px] leading-[20px] text-[#868686] hover:text-black"
                        >
                          {country.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{country.count}</span>
                        </label>
                      </div>
                    )
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Mobile Filter Toggle */}
          <div className="lg:hidden mb-6">
            <button
              onClick={toggleFilters}
              className="w-full flex justify-center items-center gap-2 py-2 px-4 border border-gray-300 rounded-md shadow-sm bg-white font-['Open_Sans',sans-serif]"
            >
              <FunnelIcon className="h-5 w-5" />
              <span>Filter Products</span>
            </button>
          </div>

          {/* Mobile Filter Panel */}
          {showFilters && (
            <div className="fixed inset-0 z-50 lg:hidden overflow-hidden">
              <div className="absolute inset-0 bg-black bg-opacity-50" onClick={toggleFilters}></div>
              <div 
                className="fixed top-0 right-0 bottom-0 bg-white w-full md:w-4/5 max-w-sm flex flex-col shadow-xl font-['Open_Sans',sans-serif]"
                style={{ height: '100%', maxHeight: '100vh' }}
              >
                <div className="sticky top-0 z-10 flex items-center justify-between p-4 border-b bg-white">
                  <h2 className="text-lg font-medium">Filter Products</h2>
                  <button 
                    onClick={toggleFilters}
                    className="text-gray-500 hover:text-black"
                  >
                    <XMarkIcon className="h-5 w-5" />
                  </button>
                </div>
                
                <div className="overflow-y-auto flex-grow p-4 pb-20">
                  {/* Categories */}
                  <div className="mb-6">
                    <h3 className="text-sm font-bold uppercase border-b border-black pb-2 mb-6">Categories</h3>
                    <div className="space-y-3">
                      {categories.map(category => (
                        <div key={category} className="flex items-center">
                          <input
                            type="checkbox"
                            id={`mobile-cat-${category.toLowerCase()}`}
                            className="mr-2 w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                            checked={isFilterActive('categories', category)}
                            onChange={() => toggleFilter('categories', category)}
                          />
                          <label htmlFor={`mobile-cat-${category.toLowerCase()}`} className="cursor-pointer text-sm text-gray-700 hover:text-black">
                            {category.toUpperCase()} <span className="text-[#c0a483] ml-1">{categoryCount[category] || 0}</span>
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Varietal - Only show when Wine category is selected */}
                  {activeFilters.categories.some(category => category.toUpperCase() === 'WINE') && (
                    <div className="mb-6 border-t border-gray-100 pt-4">
                      <h3
                        className="text-sm font-bold uppercase border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                        onClick={() => toggleSection('varietal')}
                      >
                        Varietal
                        <ChevronDownIcon className={`h-4 w-4 transition-transform text-gray-500 ${openSections.varietal ? 'rotate-180' : ''}`} />
                      </h3>
                      {openSections.varietal && (
                        <div className="space-y-3 mt-3">
                          {varietalOptions.map((varietal) => (
                            <div key={varietal.name} className="flex items-center">
                              <input
                                type="checkbox"
                                id={`mobile-varietal-${varietal.name.toLowerCase().replace(/\s+/g, '-')}`}
                                className="mr-2 w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                                checked={isFilterActive('varietals', varietal.name)}
                                onChange={() => toggleFilter('varietals', varietal.name)}
                              />
                              <label
                                htmlFor={`mobile-varietal-${varietal.name.toLowerCase().replace(/\s+/g, '-')}`}
                                className="cursor-pointer text-sm text-gray-700 hover:text-black"
                              >
                                {varietal.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{varietal.count}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Color */}
                  {colorOptions.some(option => option.count > 0) || totalActiveFilters === 0 ? (
                    <div className="mb-6 border-t border-gray-100 pt-4">
                      <h3
                        className="text-sm font-bold uppercase border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                        onClick={() => toggleSection('color')}
                      >
                        Color
                        <ChevronDownIcon className={`h-4 w-4 transition-transform text-gray-500 ${openSections.color ? 'rotate-180' : ''}`} />
                      </h3>
                      {openSections.color && (
                        <div className="space-y-3 mt-3">
                          {colorOptions.map((option) => (
                            // Only display colors with products or if no filters are active
                            (option.count > 0 || totalActiveFilters === 0) && (
                              <div key={option.name} className="flex items-center">
                                <input
                                  type="checkbox"
                                  id={`mobile-color-${option.name.toLowerCase()}`}
                                  className="mr-2 w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                                  checked={isFilterActive('colors', option.name)}
                                  onChange={() => toggleFilter('colors', option.name)}
                                />
                                <label
                                  htmlFor={`mobile-color-${option.name.toLowerCase()}`}
                                  className="cursor-pointer flex items-center text-sm text-gray-700 hover:text-black"
                                >
                                  <span
                                    className="inline-block w-3 h-3 rounded-full mr-2"
                                    style={{
                                      backgroundColor: option.name.toLowerCase() === 'red' ? '#8B0000' :
                                        option.name.toLowerCase() === 'white' ? '#F5F5DC' :
                                          option.name.toLowerCase() === 'rosé' ? '#FFB6C1' :
                                            option.name.toLowerCase() === 'orange' ? '#FFA500' : '#E5E7EB'
                                    }}
                                  ></span>
                                  {option.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{option.count}</span>
                                </label>
                              </div>
                            )
                          ))}
                        </div>
                      )}
                    </div>
                  ) : null}
                  
                  {/* Brands */}
                  <div className="mb-6 border-t border-gray-100 pt-4">
                    <h3
                      className="text-sm font-bold uppercase border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                      onClick={() => toggleSection('brands')}
                    >
                      Brands
                      <ChevronDownIcon className={`h-4 w-4 transition-transform text-gray-500 ${openSections.brands ? 'rotate-180' : ''}`} />
                    </h3>
                    {openSections.brands && (
                      <div className="space-y-3 mt-3 max-h-40 overflow-y-auto">
                        {brandOptions.map((brand) => (
                          <div key={brand.name} className="flex items-center">
                            <input
                              type="checkbox"
                              id={`mobile-brand-${brand.name.toLowerCase().replace(/\s+/g, '-')}`}
                              className="mr-2 w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                              checked={isFilterActive('brands', brand.name)}
                              onChange={() => toggleFilter('brands', brand.name)}
                            />
                            <label
                              htmlFor={`mobile-brand-${brand.name.toLowerCase().replace(/\s+/g, '-')}`}
                              className="cursor-pointer text-sm text-gray-700 hover:text-black"
                            >
                              {brand.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{brand.count}</span>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Type */}
                  <div className="mb-6 border-t border-gray-100 pt-4">
                    <h3
                      className="text-sm font-bold uppercase border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                      onClick={() => toggleSection('type')}
                    >
                      Type
                      <ChevronDownIcon className={`h-4 w-4 transition-transform text-gray-500 ${openSections.type ? 'rotate-180' : ''}`} />
                    </h3>
                    {openSections.type && (
                      <div className="space-y-3 mt-3">
                        {typeOptions.map((option) => (
                          <div key={option.name} className="flex items-center">
                            <input
                              type="checkbox"
                              id={`mobile-type-${option.name.toLowerCase()}`}
                              className="mr-2 w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                              checked={isFilterActive('types', option.name)}
                              onChange={() => toggleFilter('types', option.name)}
                            />
                            <label
                              htmlFor={`mobile-type-${option.name.toLowerCase()}`}
                              className="cursor-pointer text-sm text-gray-700 hover:text-black"
                            >
                              {option.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{option.count}</span>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  
                  {/* Country */}
                  <div className="mb-6 border-t border-gray-100 pt-4">
                    <h3
                      className="text-sm font-bold uppercase border-b border-black pb-2 mb-6 flex items-center justify-between cursor-pointer"
                      onClick={() => toggleSection('country')}
                    >
                      Country
                      <ChevronDownIcon className={`h-4 w-4 transition-transform text-gray-500 ${openSections.country ? 'rotate-180' : ''}`} />
                    </h3>
                    {openSections.country && (
                      <div className="space-y-3 mt-3">
                        {countryOptions.map((country) => (
                          <div key={country.name} className="flex items-center">
                            <input
                              type="checkbox"
                              id={`mobile-country-${country.name.toLowerCase().replace(/\s+/g, '-')}`}
                              className="mr-2 w-4 h-4 text-gray-500 border-gray-300 rounded focus:ring-gray-500 cursor-pointer"
                              checked={isFilterActive('countries', country.name)}
                              onChange={() => toggleFilter('countries', country.name)}
                            />
                            <label
                              htmlFor={`mobile-country-${country.name.toLowerCase().replace(/\s+/g, '-')}`}
                              className="cursor-pointer text-sm text-gray-700 hover:text-black"
                            >
                              {country.name.toUpperCase()} <span className="text-[#c0a483] ml-1">{country.count}</span>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                {/* Apply & Clear Buttons */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200 bg-white">
                  <div className="flex gap-3">
                    <button 
                      onClick={resetAllFilters} 
                      className="flex-1 py-2 border border-gray-300 text-gray-700 text-sm"
                    >
                      Clear All
                    </button>
                    <button 
                      onClick={toggleFilters} 
                      className="flex-1 py-2 bg-black text-white text-sm"
                    >
                      Apply Filters
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Sort and View Controls */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
              <div className="w-full md:w-auto">
                <p className="text-[#868686] font-normal text-[14px] leading-[25px] font-['Open_Sans',sans-serif]">
                  {totalActiveFilters > 0 && (
                    <div className="mb-6">
                      <div className="flex flex-wrap gap-2 items-center">
                        <span className="text-gray-600">Active filters:</span>

                        {/* Category filters */}
                        {activeFilters.categories.map(filter => (
                          <button
                            key={`category-${filter}`}
                            onClick={() => removeFilter('categories', filter)}
                            className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                          >
                            {filter.charAt(0).toUpperCase() + filter.slice(1).toLowerCase()}
                            <XMarkIcon className="h-4 w-4 ml-1" />
                          </button>
                        ))}

                        {/* Brand filters */}
                        {activeFilters.brands.map(filter => (
                          <button
                            key={`brand-${filter}`}
                            onClick={() => removeFilter('brands', filter)}
                            className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                          >
                            {filter}
                            <XMarkIcon className="h-4 w-4 ml-1" />
                          </button>
                        ))}

                        {/* Type filters */}
                        {activeFilters.types.map(filter => (
                          <button
                            key={`type-${filter}`}
                            onClick={() => removeFilter('types', filter)}
                            className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                          >
                            {filter}
                            <XMarkIcon className="h-4 w-4 ml-1" />
                          </button>
                        ))}

                        {/* Color filters */}
                        {activeFilters.colors.map(filter => (
                          <button
                            key={`color-${filter}`}
                            onClick={() => removeFilter('colors', filter)}
                            className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                          >
                            <span
                              className="inline-block w-3 h-3 rounded-full mr-1"
                              style={{
                                backgroundColor: filter.toLowerCase() === 'red' ? '#8B0000' :
                                  filter.toLowerCase() === 'white' ? '#F5F5DC' :
                                    filter.toLowerCase() === 'rosé' ? '#FFB6C1' :
                                      filter.toLowerCase() === 'orange' ? '#FFA500' : '#E5E7EB'
                              }}
                            ></span>
                            {filter}
                            <XMarkIcon className="h-4 w-4 ml-1" />
                          </button>
                        ))}

                        {/* Country filters */}
                        {activeFilters.countries.map(filter => (
                          <button
                            key={`country-${filter}`}
                            onClick={() => removeFilter('countries', filter)}
                            className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                          >
                            {filter}
                            <XMarkIcon className="h-4 w-4 ml-1" />
                          </button>
                        ))}

                        {/* Varietal filters */}
                        {activeFilters.varietals.map(filter => (
                          <button
                            key={`varietal-${filter}`}
                            onClick={() => removeFilter('varietals', filter)}
                            className="inline-flex items-center bg-gray-100 px-3 py-1 rounded-full text-sm"
                          >
                            {filter}
                            <XMarkIcon className="h-4 w-4 ml-1" />
                          </button>
                        ))}

                        <button
                          onClick={resetAllFilters}
                          className="text-primary text-sm hover:underline"
                        >
                          Clear all
                        </button>
                      </div>
                    </div>
                  )}
  
                  Showing {indexOfFirstProduct + 1}–{Math.min(indexOfLastProduct, filteredProducts.length)} of {filteredProducts.length} item(s)
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 w-full md:w-auto justify-end flex-shrink-0">
                {/* Grid View Options */}
                <div className="inline-flex border border-gray-300 overflow-x-auto max-w-full">
                  <button 
                    onClick={() => handleViewModeChange('grid-2')}
                    className={`p-1.5 sm:p-2 border-r border-gray-300 flex-shrink-0 ${viewMode === 'grid-2' ? 'bg-black text-white' : ''}`}
                    title="2-Column Grid"
                  >
                    <svg width="14" height="14" viewBox="0 0 20 20" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                      <rect width="8" height="8" fill="currentColor"></rect>
                      <rect width="8" height="8" fill="currentColor" x="12"></rect>
                      <rect width="8" height="8" fill="currentColor" y="12"></rect>
                      <rect width="8" height="8" fill="currentColor" x="12" y="12"></rect>
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleViewModeChange('grid-3')}
                    className={`p-1.5 sm:p-2 border-r border-gray-300 flex-shrink-0 ${viewMode === 'grid-3' ? 'bg-black text-white' : ''}`}
                    title="3-Column Grid"
                  >
                    <svg width="14" height="14" viewBox="0 0 20 20" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                      <rect width="5" height="5" fill="currentColor" x="0" y="0"></rect>
                      <rect width="5" height="5" fill="currentColor" x="7" y="0"></rect>
                      <rect width="5" height="5" fill="currentColor" x="14" y="0"></rect>
                      <rect width="5" height="5" fill="currentColor" x="0" y="7"></rect>
                      <rect width="5" height="5" fill="currentColor" x="7" y="7"></rect>
                      <rect width="5" height="5" fill="currentColor" x="14" y="7"></rect>
                      <rect width="5" height="5" fill="currentColor" x="0" y="14"></rect>
                      <rect width="5" height="5" fill="currentColor" x="7" y="14"></rect>
                      <rect width="5" height="5" fill="currentColor" x="14" y="14"></rect>
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleViewModeChange('grid-4')}
                    className={`p-1.5 sm:p-2 border-r border-gray-300 flex-shrink-0 ${viewMode === 'grid-4' ? 'bg-black text-white' : ''}`}
                    title="4-Column Grid"
                  >
                    <svg width="14" height="14" viewBox="0 0 20 20" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                      <rect width="4" height="4" fill="currentColor" x="0" y="0"></rect>
                      <rect width="4" height="4" fill="currentColor" x="5" y="0"></rect>
                      <rect width="4" height="4" fill="currentColor" x="10" y="0"></rect>
                      <rect width="4" height="4" fill="currentColor" x="15" y="0"></rect>
                      <rect width="4" height="4" fill="currentColor" x="0" y="5"></rect>
                      <rect width="4" height="4" fill="currentColor" x="5" y="5"></rect>
                      <rect width="4" height="4" fill="currentColor" x="10" y="5"></rect>
                      <rect width="4" height="4" fill="currentColor" x="15" y="5"></rect>
                      <rect width="4" height="4" fill="currentColor" x="0" y="10"></rect>
                      <rect width="4" height="4" fill="currentColor" x="5" y="10"></rect>
                      <rect width="4" height="4" fill="currentColor" x="10" y="10"></rect>
                      <rect width="4" height="4" fill="currentColor" x="15" y="10"></rect>
                      <rect width="4" height="4" fill="currentColor" x="0" y="15"></rect>
                      <rect width="4" height="4" fill="currentColor" x="5" y="15"></rect>
                      <rect width="4" height="4" fill="currentColor" x="10" y="15"></rect>
                      <rect width="4" height="4" fill="currentColor" x="15" y="15"></rect>
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleViewModeChange('list')}
                    className={`p-1.5 sm:p-2 border-r border-gray-300 flex-shrink-0 ${viewMode === 'list' ? 'bg-black text-white' : ''}`}
                    title="List View"
                  >
                    <svg width="14" height="14" viewBox="0 0 20 20" className="w-3.5 h-3.5 sm:w-4 sm:h-4">
                      <rect width="20" height="4" fill="currentColor"></rect>
                      <rect width="20" height="4" fill="currentColor" y="8"></rect>
                      <rect width="20" height="4" fill="currentColor" y="16"></rect>
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleViewModeChange('grid-8')}
                    className={`p-1.5 sm:p-2 border-r border-gray-300 flex-shrink-0 ${viewMode === 'grid-8' ? 'bg-black text-white' : ''}`}
                    title="8-Column Grid"
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" className="w-3.5 h-3.5 sm:w-4 sm:h-4 mx-auto">
                      <rect width="1.5" height="1.5" fill="currentColor" x="0" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="2" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="4" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="6" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="8" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="10" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="12" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="14" y="3"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="0" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="2" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="4" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="6" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="8" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="10" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="12" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="14" y="6"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="0" y="9"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="2" y="9"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="4" y="9"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="6" y="9"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="8" y="9"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="10" y="9"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="12" y="9"></rect>
                      <rect width="1.5" height="1.5" fill="currentColor" x="14" y="9"></rect>
                    </svg>
                  </button>
                  <button 
                    onClick={() => handleViewModeChange('grid-10')}
                    className={`p-1.5 sm:p-2 flex-shrink-0 ${viewMode === 'grid-10' ? 'bg-black text-white' : ''}`}
                    title="10-Column Grid"
                  >
                    <svg width="14" height="14" viewBox="0 0 16 16" className="w-3.5 h-3.5 sm:w-4 sm:h-4 mx-auto">
                      <rect width="1.2" height="1.2" fill="currentColor" x="0" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="1.6" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="3.2" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="4.8" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="6.4" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="8" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="9.6" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="11.2" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="12.8" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="14.4" y="3"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="0" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="1.6" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="3.2" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="4.8" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="6.4" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="8" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="9.6" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="11.2" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="12.8" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="14.4" y="6"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="0" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="1.6" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="3.2" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="4.8" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="6.4" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="8" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="9.6" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="11.2" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="12.8" y="9"></rect>
                      <rect width="1.2" height="1.2" fill="currentColor" x="14.4" y="9"></rect>
                    </svg>
                  </button>
                </div>

                {/* Items per Page */}
                <div className="flex items-center gap-1 sm:gap-2">
                  <span className="text-xs sm:text-sm text-gray-600 font-['Open_Sans',sans-serif] whitespace-nowrap">Show:</span>
                  <select
                    className="border border-gray-300 p-1 sm:p-2 bg-white appearance-none pr-6 sm:pr-8 relative font-['Open_Sans',sans-serif] text-xs sm:text-sm min-w-[50px]"
                    value={itemsPerPage}
                    onChange={handleItemsPerPageChange}
                  >
                    <option value={12}>12</option>
                    <option value={24}>24</option>
                    <option value={36}>36</option>
                    <option value={48}>48</option>
                  </select>
                </div>

                {/* Sorting */}
                <select
                  className="border border-gray-300 p-1 sm:p-2 bg-white appearance-none pr-6 sm:pr-8 relative text-xs sm:text-sm min-w-[120px] max-w-[140px] sm:max-w-none"
                  value={sortOrder}
                  onChange={handleSortChange}
                >
                  <option value="default">Default Sorting</option>
                  <option value="price-low-high">Price: Low to High</option>
                  <option value="price-high-low">Price: High to Low</option>
                  <option value="name-a-z">Name: A to Z</option>
                  <option value="name-z-a">Name: Z to A</option>
                </select>
              </div>
            </div>

            {/* Products Grid */}
            <div className={`
              grid
              ${viewMode === 'grid-2' ? 'grid-cols-1 sm:grid-cols-2 gap-6 justify-items-center' : 
                viewMode === 'grid-3' ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 justify-items-center' : 'gap-4'}
              ${viewMode === 'grid-3' ? '' :
                viewMode === 'grid-4' ? 'grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4' :
                viewMode === 'grid-8' ? 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8' :
                viewMode === 'grid-10' ? 'grid-cols-2 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-8 xl:grid-cols-10' :
                'grid-cols-1'}
              ${viewMode === 'list' ? 'list-view' : ''}
            `}>
              {currentProducts.length > 0 ? (
                currentProducts.map((product) => (
                  <div key={product.id || product.sku} className={`group overflow-hidden ${
                    viewMode === 'list' ? 'flex flex-col sm:flex-row' : 
                    viewMode === 'grid-2' ? 'w-full max-w-[280px] sm:max-w-[320px]' : 
                    viewMode === 'grid-3' ? 'w-full max-w-[240px] sm:max-w-[260px] md:max-w-[280px]' : ''
                  }`}>
                    <Link to={`/product/${product.id || product.sku}`} className={`block ${viewMode === 'list' ? 'flex flex-col sm:flex-row w-full' : ''}`}>
                      <div className={`relative bg-white flex items-center justify-center ${
                        viewMode === 'grid-4' ? 'border border-gray-300' : 'border border-gray-300'
                      } ${
                        viewMode === 'list' ? 'w-full sm:w-1/3 h-[320px] sm:h-[300px]' : 
                        viewMode === 'grid-2' ? 'h-[260px] sm:h-[300px] md:h-[320px]' :
                        viewMode === 'grid-3' ? 'h-[220px] sm:h-[240px] md:h-[260px] lg:h-[280px]' :
                        viewMode === 'grid-4' ? 'h-[200px] sm:h-[220px] md:h-[240px] lg:h-[260px]' :
                        viewMode === 'grid-8' ? 'h-[120px] sm:h-[140px] md:h-[160px] lg:h-[180px] xl:h-[200px]' :
                        viewMode === 'grid-10' ? 'h-[100px] sm:h-[120px] md:h-[140px] lg:h-[160px] xl:h-[180px]' :
                        'h-[320px] sm:h-[350px] md:h-[380px] lg:h-[400px]'
                      }`}>
                        {/* Watermark background */}
                        <div className="absolute inset-0 z-0 flex flex-col justify-center overflow-hidden opacity-5 w-full h-full">
                          {[...Array(5)].map((_, row) => (
                            <div key={row} className="flex whitespace-nowrap w-full justify-between gap-10">
                              {[...Array(2)].map((_, col) => (
                                <span
                                  key={`${row}-${col}`}
                                  className="text-transparent whitespace-nowrap py-8"
                                  style={{
                                    fontSize: '25px',
                                    WebkitTextStroke: '1px #c0a483',
                                    textStroke: '1px #c0a483',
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
                        <OptimizedImage
                          src={product.image || (product.images && product.images.split(',')[0])}
                          alt={product.name || product.post_title}
                          className={`w-auto h-auto object-contain mx-auto relative z-10 ${
                            viewMode === 'grid-4' ? 'max-w-[98%] max-h-[98%]' : 'max-w-[95%] max-h-[95%]'
                          }`}
                          effect="blur"
                          placeholderSrc="/placeholder.png"
                        />
                        {(product.isHot || product.isSpecial || product.isLimitedEdition || product.isNewArrival) && (
                          <div className={`absolute top-4 right-4 z-50 ${
                            product.isHot ? 'bg-[#c0a483] ' : 
                            product.isLimitedEdition ? 'bg-dark' : 
                            product.isSpecial ? 'bg-secondary' : 
                            'bg-teal-500'
                          } text-white text-xs px-2 py-1 font-medium`}>
                            {product.isHot ? 'HOT' : 
                            product.isLimitedEdition ? 'LIMITED' : 
                            product.isSpecial ? 'SPECIAL' : 
                            'NEW'}
                          </div>
                        )}
                      </div>
                      <div className={`${
                        viewMode === 'list' ? 'p-4 w-full sm:w-2/3 text-center sm:text-left' : 
                        viewMode === 'grid-2' ? 'p-4 text-center mt-4' :
                        'p-2 text-center'
                      }`}>
                        <h3 className={`uppercase text-black mb-2 font-medium tracking-wide line-clamp-2 ${
                          viewMode === 'grid-2' ? 'text-sm md:text-base' : 
                          viewMode === 'grid-8' ? 'text-xs' :
                          viewMode === 'grid-10' ? 'text-xs' :
                          'text-xs md:text-sm'
                        }`}>
                          {product.name || product.post_title}
                        </h3>
                        <p className={`text-[#a37e37] font-medium ${
                          viewMode === 'grid-2' ? 'text-base md:text-lg' : 
                          viewMode === 'grid-8' ? 'text-xs' :
                          viewMode === 'grid-10' ? 'text-xs' :
                          'text-sm md:text-base'
                        }`}>
                          ${(product.price || product.regular_price || 0).toFixed(2)}
                        </p>
                        {viewMode === 'list' && (
                          <div className="mt-3 space-y-2">
                            {/* Product Description */}
                            <p className="text-gray-600 text-sm line-clamp-2">
                              {product.description || product.post_excerpt || 'No description available.'}
                            </p>
                            
                            {/* Product Details Grid */}
                            <div className="grid grid-cols-2 gap-2 mt-3 text-xs font-['Open_Sans',sans-serif]">
                              {(product.brand || product['tax:product_brand']) && (
                                <div>
                                  <span className="text-gray-500 font-medium">Brand:</span>
                                  <span className="text-gray-700 ml-1">{product.brand || product['tax:product_brand']}</span>
                                </div>
                              )}
                              
                              {(product.country || product['tax:Country']) && (
                                <div>
                                  <span className="text-gray-500 font-medium">Country:</span>
                                  <span className="text-gray-700 ml-1">{product.country || product['tax:Country']}</span>
                                </div>
                              )}
                              
                              {(product.type || product['tax:type']) && (
                                <div>
                                  <span className="text-gray-500 font-medium">Type:</span>
                                  <span className="text-gray-700 ml-1">{product.type || product['tax:type']}</span>
                                </div>
                              )}
                              
                              {product.sku && (
                                <div>
                                  <span className="text-gray-500 font-medium">SKU:</span>
                                  <span className="text-gray-700 ml-1">{product.sku}</span>
                                </div>
                              )}
                              
                              {(product.varietal || product['tax:wine_varietal']) && (
                                <div>
                                  <span className="text-gray-500 font-medium">Varietal:</span>
                                  <span className="text-gray-700 ml-1">{product.varietal || product['tax:wine_varietal']}</span>
                                </div>
                              )}
                              
                              {product['attribute:pa_color'] && (
                                <div>
                                  <span className="text-gray-500 font-medium">Color:</span>
                                  <span className="text-gray-700 ml-1">{product['attribute:pa_color']}</span>
                                </div>
                              )}
                              
                              {product.volume && (
                                <div>
                                  <span className="text-gray-500 font-medium">Volume:</span>
                                  <span className="text-gray-700 ml-1">{product.volume}</span>
                                </div>
                              )}
                              
                              {product.alcohol_content && (
                                <div>
                                  <span className="text-gray-500 font-medium">Alcohol:</span>
                                  <span className="text-gray-700 ml-1">{product.alcohol_content}%</span>
                                </div>
                              )}
                            </div>
                            
                            {/* Stock Status */}
                            {product.stock_status && (
                              <div className="mt-2">
                                <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                                  product.stock_status === 'instock' 
                                    ? 'bg-green-100 text-green-800' 
                                    : product.stock_status === 'outofstock'
                                    ? 'bg-red-100 text-red-800'
                                    : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                  {product.stock_status === 'instock' ? 'In Stock' : 
                                   product.stock_status === 'outofstock' ? 'Out of Stock' : 
                                   'Limited Stock'}
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </Link>
                  </div>
                ))
              ) : (
                <div className="col-span-full py-12 text-center text-gray-500">
                  No products found matching your criteria
              </div>
            )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center mt-8">
                <nav className="pagination flex flex-wrap items-center justify-center gap-2 font-['Open_Sans',sans-serif]">
                  <button
                    onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
                    disabled={currentPage === 1}
                    className="w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black hover:bg-black hover:text-white disabled:opacity-50 disabled:hover:border-gray-300 disabled:hover:bg-transparent disabled:hover:text-inherit disabled:cursor-not-allowed"
                    aria-label="Previous page"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  
                  {/* Show first page */}
                  {totalPages > 5 && currentPage > 3 && (
                    <>
                      <button
                        onClick={() => handlePageChange(1)}
                        className="pagination-link w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black hover:bg-black hover:text-white relative"
                      >
                        1
                      </button>
                      {currentPage > 4 && (
                        <span className="px-2">...</span>
                      )}
                    </>
                  )}
                  
                  {/* Calculate visible page numbers */}
                  {[...Array(totalPages)].map((_, i) => {
                    const pageNumber = i + 1;
                    // Only render page numbers within range of current page
                    if (
                      (totalPages <= 5) || 
                      (pageNumber >= currentPage - 1 && pageNumber <= currentPage + 1) ||
                      (currentPage <= 3 && pageNumber <= 5) ||
                      (currentPage >= totalPages - 2 && pageNumber >= totalPages - 4)
                    ) {
                      return (
                        <button
                          key={i}
                          onClick={() => handlePageChange(pageNumber)}
                          className={`pagination-link w-10 h-10 flex items-center justify-center relative ${
                            currentPage === pageNumber 
                              ? 'bg-black text-white font-medium' 
                              : 'border border-gray-300 hover:border-black hover:bg-black hover:text-white text-gray-700'
                          }`}
                        >
                          {pageNumber}
                        </button>
                      );
                    }
                    return null;
                  })}
                  
                  {/* Show last page */}
                  {totalPages > 5 && currentPage < totalPages - 2 && (
                    <>
                      {currentPage < totalPages - 3 && (
                        <span className="px-2">...</span>
                      )}
                      <button
                        onClick={() => handlePageChange(totalPages)}
                        className="pagination-link w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black hover:bg-black hover:text-white relative"
                      >
                        {totalPages}
                      </button>
                    </>
                  )}
                  
                  <button
                    onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="w-10 h-10 flex items-center justify-center border border-gray-300 hover:border-black hover:bg-black hover:text-white disabled:opacity-50 disabled:hover:border-gray-300 disabled:hover:bg-transparent disabled:hover:text-inherit disabled:cursor-not-allowed"
                    aria-label="Next page"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </nav>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Add styles for list view and responsive fixes */}
      <style jsx="true">{`
        .list-view .group:hover img {
          transform: scale(1.05);
        }
        
        /* Grid-2 specific styling */
        .grid-cols-1.sm\\:grid-cols-2 .group {
          border: none;
          margin-bottom: 2rem;
        }
        
        .grid-cols-1.sm\\:grid-cols-2 .group a {
          display: block;
        }
        
        .grid-cols-1.sm\\:grid-cols-2 .group img {
          max-height: 75%;
          object-fit: contain;
          margin-bottom: 1rem;
        }
        
        .grid-cols-1.sm\\:grid-cols-2 .group .relative {
          overflow: hidden;
          margin-bottom: 1rem;
        }
        
        /* Grid-3 and Grid-4 specific styling */
        .grid-cols-1.sm\\:grid-cols-2.md\\:grid-cols-3 .group img,
        .grid-cols-1.sm\\:grid-cols-2.md\\:grid-cols-3.lg\\:grid-cols-4 .group img {
          max-width: 95%;
          max-height: 75%;
          object-fit: contain;
        }
        
        /* Grid-8 and Grid-10 specific styling */
        .grid-cols-2.sm\\:grid-cols-3.md\\:grid-cols-4.lg\\:grid-cols-6.xl\\:grid-cols-8 .group img,
        .grid-cols-2.sm\\:grid-cols-4.md\\:grid-cols-5.lg\\:grid-cols-8.xl\\:grid-cols-10 .group img {
          max-width: 90%;
          max-height: 80%;
          object-fit: contain;
        }
        
        /* Compact grid padding */
        .grid-cols-2.sm\\:grid-cols-3.md\\:grid-cols-4.lg\\:grid-cols-6.xl\\:grid-cols-8 .group > a > div:last-child,
        .grid-cols-2.sm\\:grid-cols-4.md\\:grid-cols-5.lg\\:grid-cols-8.xl\\:grid-cols-10 .group > a > div:last-child {
          padding: 0.75rem 0.5rem;
        }
        
        /* Ensure all product containers maintain proper image boundaries */
        .group .relative {
          overflow: visible;
          display: flex;
          align-items: center;
          justify-content: center;
          background-position: center;
          background-size: contain;
          background-repeat: no-repeat;
        }
        
        /* Grid-2 specific styling for tighter borders with hover padding */
        .grid-cols-1.sm\\:grid-cols-2 .group .relative {
          padding: 0.25rem 0.0625rem;
        }
        
        /* Grid-3 specific styling for tighter borders with hover padding */
        .grid-cols-1.sm\\:grid-cols-2.md\\:grid-cols-3 .group .relative {
          padding: 0.25rem 0.125rem;
        }
        
        /* Grid-4 specific styling for tighter borders with hover padding */
        .grid-cols-1.sm\\:grid-cols-2.md\\:grid-cols-3.lg\\:grid-cols-4 .group .relative {
          padding: 0.25rem 0.125rem;
        }
        
        /* Grid-2 specific image sizing for optimal border distance */
        .grid-cols-1.sm\\:grid-cols-2 .group img {
          max-width: 99% !important;
          max-height: 99% !important;
        }
        
        /* Grid-3 specific image sizing for optimal border distance */
        .grid-cols-1.sm\\:grid-cols-2.md\\:grid-cols-3 .group img {
          max-width: 98% !important;
          max-height: 98% !important;
        }
        
        /* Grid-4 specific image sizing for optimal border distance */
        .grid-cols-1.sm\\:grid-cols-2.md\\:grid-cols-3.lg\\:grid-cols-4 .group img {
          max-width: 98% !important;
          max-height: 98% !important;
        }
        
        /* Grid-8 specific styling for tighter borders with hover padding */
        .grid-cols-2.sm\\:grid-cols-3.md\\:grid-cols-4.lg\\:grid-cols-6.xl\\:grid-cols-8 .group .relative {
          padding: 0.1875rem 0.0625rem;
        }
        
        /* Grid-8 specific image sizing for optimal border distance */
        .grid-cols-2.sm\\:grid-cols-3.md\\:grid-cols-4.lg\\:grid-cols-6.xl\\:grid-cols-8 .group img {
          max-width: 98% !important;
          max-height: 98% !important;
        }
        
        /* Grid-10 specific styling for tighter borders with hover padding */
        .grid-cols-2.sm\\:grid-cols-4.md\\:grid-cols-5.lg\\:grid-cols-8.xl\\:grid-cols-10 .group .relative {
          padding: 0.1875rem 0.0625rem;
        }
        
        /* Grid-10 specific image sizing for optimal border distance */
        .grid-cols-2.sm\\:grid-cols-4.md\\:grid-cols-5.lg\\:grid-cols-8.xl\\:grid-cols-10 .group img {
          max-width: 98% !important;
          max-height: 98% !important;
        }
        
        /* Ensure images don't overflow their containers */
        .group img {
          max-width: 95%;
          max-height: 95%;
          width: auto !important;
          height: auto !important;
          object-fit: contain;
          transition: transform 0.3s ease;
          display: block;
          margin: 0 auto;
        }
        
        /* Hover effects for all grid views */
        .group:hover img {
          transform: scale(1.05);
        }
        
        /* Force image aspect ratio to be maintained */
        .lazy-load-image-background, 
        .lazy-load-image-loaded {
          width: 100% !important;
          height: 100% !important;
          display: flex !important;
          align-items: center !important;
          justify-content: center !important;
          padding: 0 !important;
          margin: 0 !important;
        }
        
        /* Remove padding from lazy loading span wrapper */
        .group .relative .lazy-load-image-background {
          padding: 0 !important;
          margin: 0 !important;
        }
        
        /* Ensure the lazy loading wrapper doesn't add extra space */
        .lazy-load-image-background.blur,
        .lazy-load-image-background.lazy-load-image-loaded {
          padding: 0 !important;
          margin: 0 !important;
          border: none !important;
        }
        
        /* Ensure image container has enough height */
        .group .relative {
          min-height: 250px;
        }
        
        /* Custom scrollbar for filters */
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #d1d1d1;
          border-radius: 3px;
        }
        
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #a0a0a0;
        }
        
        /* Pagination Styles */
        .pagination {
          margin: 2rem 0;
          font-family: 'Open Sans', sans-serif;
        }
        
        .pagination-link {
          position: relative;
          transition: all 0.2s ease;
        }
        
        /* Remove the underline hover effect */
        .pagination-link:hover::after {
          content: none;
        }
        
        .pagination-link.active {
          border: none;
          background-color: black;
          color: white;
        }
        
        /* Remove the underline for active state */
        .pagination-link.active::after {
          content: none;
        }

        @media (max-width: 640px) {
          .list-view .group a {
            display: flex;
            flex-direction: column;
          }
          .list-view .group a > div:first-child {
            width: 100%;
            height: 320px;
          }
          .list-view .group a > div:last-child {
            width: 100%;
            text-align: center;
          }
          
          /* Mobile Pagination Styles */
          .pagination {
            gap: 0.25rem;
          }
          
          .pagination button, 
          .pagination-link {
            width: 35px;
            height: 35px;
            font-size: 0.875rem;
          }
        }

        /* Improved responsive styles */
        @media (min-width: 1024px) and (max-width: 1279px) {
          .lg\\:grid-cols-3 {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }
        
        @media (min-width: 1280px) {
          .lg\\:grid-cols-3 {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }
        }

        /* Mobile filter panel styles */
        @media (max-width: 767px) {
          body.filters-open {
            overflow: hidden;
            position: fixed;
            width: 100%;
            height: 100%;
          }
        }
        
        /* Responsive pagination styles */
        @media (max-width: 480px) {
          /* Make pagination buttons slightly smaller on mobile */
          .pagination button, 
          .pagination-link {
            width: 32px;
            height: 32px;
            font-size: 0.8rem;
          }
          
          /* Ensure pagination wraps properly */
          .pagination {
            justify-content: center;
            max-width: 100%;
            padding: 0 0.5rem;
          }
        }

        /* Checkbox customization */
        input[type="checkbox"] {
          appearance: none;
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          border: 2px solid #868686;  /* Made border darker and thicker */
          border-radius: 2px;
          outline: none;
          cursor: pointer;
          background-color: white;
          position: relative;
        }

        input[type="checkbox"]:checked {
          background-color: #868686;  /* Made checkbox darker when checked */
          border-color: #868686;
        }

        input[type="checkbox"]:checked::after {
          content: "";
          position: absolute;
          width: 5px;
          height: 9px;
          border-right: 2px solid white;
          border-bottom: 2px solid white;
          top: 1px;
          left: 4px;
          transform: rotate(45deg);
        }
      `}</style>
    </div>
  );
};

export default ShopPage;
