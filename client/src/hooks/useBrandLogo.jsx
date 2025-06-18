import { useState, useEffect } from 'react';
import { getBrandLogo, getBrandLogosMap, fetchCarouselBrands } from '../utils/brandLogoMatcher';

/**
 * Hook to get a single brand logo
 * @param {string} brandName - The product brand name
 * @returns {Object} - { logo: string|null, loading: boolean, brandInfo: object|null }
 */
export const useBrandLogo = (brandName) => {
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(false);
  const [brandInfo, setBrandInfo] = useState(null);

  useEffect(() => {
    if (!brandName) {
      setLogo(null);
      setBrandInfo(null);
      return;
    }

    setLoading(true);
    
    getBrandLogo(brandName)
      .then((matchingBrand) => {
        if (matchingBrand) {
          setLogo(matchingBrand.image);
          setBrandInfo(matchingBrand);
        } else {
          setLogo(null);
          setBrandInfo(null);
        }
      })
      .catch((error) => {
        console.error('Error fetching brand logo:', error);
        setLogo(null);
        setBrandInfo(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [brandName]);

  return { logo, loading, brandInfo };
};

/**
 * Hook to get multiple brand logos at once
 * @param {Array} brandNames - Array of product brand names
 * @returns {Object} - { logoMap: object, loading: boolean }
 */
export const useBrandLogosMap = (brandNames) => {
  const [logoMap, setLogoMap] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!Array.isArray(brandNames) || brandNames.length === 0) {
      setLogoMap({});
      return;
    }

    setLoading(true);
    
    getBrandLogosMap(brandNames)
      .then((map) => {
        setLogoMap(map);
      })
      .catch((error) => {
        console.error('Error fetching brand logos map:', error);
        setLogoMap({});
      })
      .finally(() => {
        setLoading(false);
      });
  }, [JSON.stringify(brandNames)]); // Use JSON.stringify for array comparison

  return { logoMap, loading };
};

/**
 * Hook to get all carousel brands for admin purposes
 * @returns {Object} - { carouselBrands: array, loading: boolean, refetch: function }
 */
export const useCarouselBrands = () => {
  const [carouselBrands, setCarouselBrands] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchBrands = async () => {
    setLoading(true);
    try {
      const brands = await fetchCarouselBrands();
      setCarouselBrands(brands);
    } catch (error) {
      console.error('Error fetching carousel brands:', error);
      setCarouselBrands([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBrands();
  }, []);

  return { 
    carouselBrands, 
    loading, 
    refetch: fetchBrands 
  };
}; 