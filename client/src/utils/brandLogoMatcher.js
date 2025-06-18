import axios from 'axios';

// Cache for carousel brands to avoid repeated API calls
let carouselBrandsCache = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

/**
 * Fetch carousel brands from the API with caching
 */
export const fetchCarouselBrands = async () => {
  const now = Date.now();
  
  // Return cached data if still valid
  if (carouselBrandsCache && (now - cacheTimestamp) < CACHE_DURATION) {
    return carouselBrandsCache;
  }
  
  try {
    const response = await axios.get('/api/carousel-brands');
    if (response.status === 200) {
      carouselBrandsCache = response.data;
      cacheTimestamp = now;
      return carouselBrandsCache;
    }
  } catch (error) {
    console.error('Error fetching carousel brands:', error);
  }
  
  return [];
};

/**
 * Match a product brand name with carousel brands to get logo
 * @param {string} productBrandName - The brand name from product
 * @param {Array} carouselBrands - Array of carousel brands (optional, will fetch if not provided)
 * @returns {Object|null} - Carousel brand object with logo, or null if no match
 */
export const getBrandLogo = async (productBrandName, carouselBrands = null) => {
  if (!productBrandName || typeof productBrandName !== 'string') {
    return null;
  }
  
  // Get carousel brands if not provided
  if (!carouselBrands) {
    carouselBrands = await fetchCarouselBrands();
  }
  
  if (!Array.isArray(carouselBrands) || carouselBrands.length === 0) {
    return null;
  }
  
  // Normalize the product brand name for comparison
  const normalizedProductBrand = productBrandName.trim().toLowerCase();
  
  // Find matching carousel brand (case-insensitive)
  const matchingBrand = carouselBrands.find(carouselBrand => {
    if (!carouselBrand.name || !carouselBrand.active) {
      return false;
    }
    
    const normalizedCarouselBrand = carouselBrand.name.trim().toLowerCase();
    return normalizedCarouselBrand === normalizedProductBrand;
  });
  
  return matchingBrand || null;
};

/**
 * Get logos for multiple product brands at once
 * @param {Array} productBrands - Array of brand names from products
 * @returns {Object} - Object mapping brand names to logo URLs
 */
export const getBrandLogosMap = async (productBrands) => {
  if (!Array.isArray(productBrands) || productBrands.length === 0) {
    return {};
  }
  
  const carouselBrands = await fetchCarouselBrands();
  const logoMap = {};
  
  for (const brandName of productBrands) {
    const brandWithLogo = await getBrandLogo(brandName, carouselBrands);
    if (brandWithLogo) {
      logoMap[brandName] = {
        logo: brandWithLogo.image,
        name: brandWithLogo.name
      };
    }
  }
  
  return logoMap;
};

/**
 * Clear the carousel brands cache (useful when brands are updated)
 */
export const clearBrandCache = () => {
  carouselBrandsCache = null;
  cacheTimestamp = 0;
};

/**
 * Check if a product brand has a logo available
 * @param {string} productBrandName - The brand name from product
 * @returns {boolean} - True if logo is available
 */
export const hasBrandLogo = async (productBrandName) => {
  const brandWithLogo = await getBrandLogo(productBrandName);
  return brandWithLogo !== null;
}; 