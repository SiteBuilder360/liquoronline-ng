import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Create context
const TaxonomyContext = createContext();

// Custom hook for accessing the context
export const useTaxonomy = () => useContext(TaxonomyContext);

// Constants for retry logic
const MAX_RETRIES = 3;
const INITIAL_DELAY = 1000; // 1 second

// Helper function to remove duplicates from arrays
function removeDuplicates(arr) {
  if (!Array.isArray(arr)) return [];
  const seen = new Map();
  return arr.filter(item => {
    if (!item) return false;
    const itemLower = typeof item === 'string' ? item.toLowerCase() : String(item).toLowerCase();
    if (seen.has(itemLower)) return false;
    seen.set(itemLower, true);
    return true;
  });
}

// Helper function with retry logic for fetching taxonomy data
async function fetchTaxonomyWithRetry(type, retries = 0, delay = INITIAL_DELAY) {
  try {
    const API_URL = import.meta.env.VITE_API_BASE_URL || '';
    const response = await fetch(`${API_URL}/api/taxonomy/${type}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch ${type}: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return Array.isArray(data) ? removeDuplicates(data) : [];
  } catch (error) {
    console.error(`Error fetching ${type} (attempt ${retries + 1}):`, error);
    
    // If we have retries left, try again after delay
    if (retries < MAX_RETRIES) {
      console.log(`Retrying ${type} fetch in ${delay}ms... (${retries + 1}/${MAX_RETRIES})`);
      
      // Wait for the delay
      await new Promise(resolve => setTimeout(resolve, delay));
      
      // Exponential backoff for next retry
      const nextDelay = delay * 2;
      
      // Recursive retry with incremented counter and increased delay
      return fetchTaxonomyWithRetry(type, retries + 1, nextDelay);
    }
    
    // If we're out of retries, return an empty array
    console.error(`Failed to fetch ${type} after ${MAX_RETRIES} retries`);
    return [];
  }
}

// Provider component
export const TaxonomyProvider = ({ children }) => {
  // State for each taxonomy type
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [countries, setCountries] = useState([]);
  const [varietals, setVarietals] = useState([]);
  const [types, setTypes] = useState([]);
  
  // Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Track when data was last updated
  const [lastUpdated, setLastUpdated] = useState(null);
  
  // Function to load all taxonomy data
  const loadTaxonomyData = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      // Fetch all taxonomy data in parallel
      const [
        categoriesData,
        brandsData,
        countriesData,
        varietalsData,
        typesData
      ] = await Promise.all([
        fetchTaxonomyWithRetry('categories'),
        fetchTaxonomyWithRetry('brands'),
        fetchTaxonomyWithRetry('countries'),
        fetchTaxonomyWithRetry('varietals'),
        fetchTaxonomyWithRetry('types')
      ]);
      
      // Update state with fetched data
      setCategories(categoriesData);
      setBrands(brandsData);
      setCountries(countriesData);
      setVarietals(varietalsData);
      setTypes(typesData);
      
      // Update last updated timestamp
      setLastUpdated(new Date());
      
      // Log success
      console.log('All taxonomy data loaded successfully');
    } catch (err) {
      console.error('Error loading taxonomy data:', err);
      setError(err.message || 'Failed to load taxonomy data');
    } finally {
      setLoading(false);
    }
  }, []);

  // Function to manually refresh taxonomy data
  const refreshTaxonomies = useCallback(async () => {
    console.log('Manually refreshing taxonomy data');
    return loadTaxonomyData();
  }, [loadTaxonomyData]);

  // Initialize taxonomy data on component mount
  useEffect(() => {
    loadTaxonomyData();
    
    // Set up auto-refresh every 5 minutes
    const refreshInterval = setInterval(() => {
      console.log('Auto-refreshing taxonomy data (5 min interval)');
      loadTaxonomyData();
    }, 5 * 60 * 1000);
    
    // Create and set up the custom event listener for Excel uploads
    const handleExcelUploadComplete = () => {
      console.log('Excel upload complete event received, refreshing taxonomy data');
      loadTaxonomyData();
    };

    // Add event listener for the custom event
    window.addEventListener('excelUploadComplete', handleExcelUploadComplete);
    
    // Clean up on unmount
    return () => {
      clearInterval(refreshInterval);
      window.removeEventListener('excelUploadComplete', handleExcelUploadComplete);
    };
  }, [loadTaxonomyData]);

  // Value to be provided by the context
  const value = {
    categories,
    brands,
    countries,
    varietals,
    types,
    loading,
    error,
    lastUpdated,
    refreshTaxonomies
  };

  return (
    <TaxonomyContext.Provider value={value}>
      {children}
    </TaxonomyContext.Provider>
  );
};

export default TaxonomyContext; 