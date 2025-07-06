import { useEffect } from 'react';
import { useSEOSettings } from '../../hooks/useSEOSettings';

const SEOHead = ({ 
  title = "Liquor Online - Premium Liquor Store", 
  description = "Shop premium liquor, wines, and beers at Liquor Online - your trusted online liquor store with nationwide delivery.",
  keywords = "liquor store, online liquor, wine, beer, spirits, whiskey, vodka, rum, gin, tequila, champagne, cognac, scotch, bourbon, Canada liquor delivery",
  url = "https://demo.liquoronline.ca",
  image = "https://demo.liquoronline.ca/assets/logo.png",
  type = "website",
  structuredData = null,
  noindex = false
}) => {
  const { seoSettings, loading } = useSEOSettings();
  
  // Determine if indexing should be disabled based on database settings
  // CLIENT REQUIREMENT: Default to NO search engine visibility
  // Only enable indexing if database explicitly has indexingEnabled: true
  const shouldDisableIndexing = loading || !seoSettings || !seoSettings.indexingEnabled;
  const finalNoindex = noindex || shouldDisableIndexing;
  
  useEffect(() => {
    // Update document title
    document.title = title;
    
    // Helper function to update or create meta tag
    const updateMetaTag = (selector, content) => {
      let element = document.querySelector(selector);
      if (element) {
        element.setAttribute('content', content);
      } else {
        element = document.createElement('meta');
        if (selector.includes('property=')) {
          element.setAttribute('property', selector.match(/property="([^"]*)/)[1]);
        } else if (selector.includes('name=')) {
          element.setAttribute('name', selector.match(/name="([^"]*)/)[1]);
        }
        element.setAttribute('content', content);
        document.head.appendChild(element);
      }
    };
    
    // Update basic meta tags
    updateMetaTag('meta[name="description"]', description);
    updateMetaTag('meta[name="keywords"]', keywords);
    updateMetaTag('meta[name="robots"]', finalNoindex ? 'noindex, nofollow' : 'index, follow');
    
    // Add additional SEO meta tags
    updateMetaTag('meta[name="author"]', 'Liquor Online');
    updateMetaTag('meta[name="viewport"]', 'width=device-width, initial-scale=1.0');
    updateMetaTag('meta[name="theme-color"]', '#c9393b');
    
    // Update Open Graph tags
    updateMetaTag('meta[property="og:title"]', title);
    updateMetaTag('meta[property="og:description"]', description);
    updateMetaTag('meta[property="og:url"]', url);
    updateMetaTag('meta[property="og:image"]', image);
    updateMetaTag('meta[property="og:type"]', type);
    updateMetaTag('meta[property="og:site_name"]', 'Liquor Online');
    updateMetaTag('meta[property="og:locale"]', 'en_CA');
    
    // Update Twitter tags
    updateMetaTag('meta[name="twitter:card"]', 'summary_large_image');
    updateMetaTag('meta[name="twitter:title"]', title);
    updateMetaTag('meta[name="twitter:description"]', description);
    updateMetaTag('meta[name="twitter:image"]', image);
    
    // Add additional social media meta tags
    updateMetaTag('meta[property="article:author"]', 'Liquor Online');
    updateMetaTag('meta[property="fb:app_id"]', ''); // Add if you have Facebook app
    
    // Update canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute('href', url);
    } else {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      canonical.setAttribute('href', url);
      document.head.appendChild(canonical);
    }
    
    // Add alternate language tags for international SEO
    let alternateLang = document.querySelector('link[rel="alternate"][hreflang="en-ca"]');
    if (!alternateLang) {
      alternateLang = document.createElement('link');
      alternateLang.setAttribute('rel', 'alternate');
      alternateLang.setAttribute('hreflang', 'en-ca');
      alternateLang.setAttribute('href', url);
      document.head.appendChild(alternateLang);
    }
    
    // Add preconnect links for performance
    const preconnectUrls = [
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
      'https://cdn.sheetjs.com'
    ];
    
    preconnectUrls.forEach(preconnectUrl => {
      if (!document.querySelector(`link[rel="preconnect"][href="${preconnectUrl}"]`)) {
        const preconnect = document.createElement('link');
        preconnect.setAttribute('rel', 'preconnect');
        preconnect.setAttribute('href', preconnectUrl);
        if (preconnectUrl.includes('gstatic')) {
          preconnect.setAttribute('crossorigin', '');
        }
        document.head.appendChild(preconnect);
      }
    });
    
    // Add structured data if provided
    if (structuredData) {
      let structuredDataElement = document.querySelector('#dynamic-structured-data');
      if (structuredDataElement) {
        structuredDataElement.textContent = JSON.stringify(structuredData);
      } else {
        structuredDataElement = document.createElement('script');
        structuredDataElement.setAttribute('type', 'application/ld+json');
        structuredDataElement.setAttribute('id', 'dynamic-structured-data');
        structuredDataElement.textContent = JSON.stringify(structuredData);
        document.head.appendChild(structuredDataElement);
      }
    }
    
    // Clean up function to remove dynamic elements when component unmounts
    return () => {
      const dynamicStructuredData = document.querySelector('#dynamic-structured-data');
      if (dynamicStructuredData) {
        dynamicStructuredData.remove();
      }
    };
  }, [title, description, keywords, url, image, type, structuredData, finalNoindex]);
  
  return null; // This component doesn't render anything
};

export default SEOHead; 