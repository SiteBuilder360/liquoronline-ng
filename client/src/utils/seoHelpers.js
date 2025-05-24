// SEO Helper Functions for Liquor Online

export const generateProductSchema = (product) => {
  if (!product) return null;

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name || product.post_title,
    "description": product.description || `Premium ${product.category} from ${product.brand || 'top brands'}. Available for delivery across Canada.`,
    "image": product.image ? [product.image] : [],
    "brand": {
      "@type": "Brand",
      "name": product.brand || "Premium Brands"
    },
    "category": product.category,
    "sku": product.sku,
    "mpn": product.sku, // Manufacturer Part Number
    "offers": {
      "@type": "Offer",
      "@id": `https://demo.liquoronline.ca/product/${product.id}#offer`,
      "url": `https://demo.liquoronline.ca/product/${product.id}`,
      "priceCurrency": "CAD",
      "price": product.price,
      "priceValidUntil": "2024-12-31",
      "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      "itemCondition": "https://schema.org/NewCondition",
      "seller": {
        "@type": "Organization",
        "name": "Liquor Online",
        "url": "https://demo.liquoronline.ca"
      }
    },
    "aggregateRating": {
      "@type": "AggregateRating",
      "ratingValue": "4.5",
      "reviewCount": "25",
      "bestRating": "5",
      "worstRating": "1"
    },
    "additionalProperty": [
      {
        "@type": "PropertyValue",
        "name": "Country of Origin",
        "value": product.country || "Various"
      },
      {
        "@type": "PropertyValue", 
        "name": "Product Type",
        "value": product.type || product.category
      },
      {
        "@type": "PropertyValue",
        "name": "Volume",
        "value": product.size || "750 ML"
      }
    ]
  };
};

export const generateCollectionSchema = (products, title, description, url) => {
  if (!products || products.length === 0) return null;

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "name": title,
    "description": description,
    "url": url,
    "mainEntity": {
      "@type": "ItemList",
      "numberOfItems": products.length,
      "itemListElement": products.slice(0, 10).map((product, index) => ({
        "@type": "ListItem",
        "position": index + 1,
        "item": {
          "@type": "Product",
          "name": product.name || product.post_title,
          "url": `https://demo.liquoronline.ca/product/${product.id}`,
          "image": product.image,
          "offers": {
            "@type": "Offer",
            "price": product.price,
            "priceCurrency": "CAD",
            "availability": product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
          }
        }
      }))
    }
  };
};

export const generateSEOTitle = (productName, category, brand) => {
  let title = productName || 'Product';
  
  if (category) {
    title += ` - Premium ${category}`;
  }
  
  if (brand) {
    title += ` by ${brand}`;
  }
  
  title += ' | Liquor Online';
  
  // Limit title length for SEO best practices
  if (title.length > 60) {
    title = title.substring(0, 57) + '...';
  }
  
  return title;
};

export const generateSEODescription = (product, maxLength = 160) => {
  let description = '';
  
  if (product.description) {
    description = product.description;
  } else {
    description = `Shop ${product.name || 'premium liquor'}`;
    
    if (product.brand) {
      description += ` from ${product.brand}`;
    }
    
    if (product.price) {
      description += ` for $${product.price.toFixed(2)}`;
    }
    
    description += '. Fast delivery across Canada. Premium quality guaranteed.';
  }
  
  // Clean up description and limit length
  description = description.replace(/\s+/g, ' ').trim();
  
  if (description.length > maxLength) {
    description = description.substring(0, maxLength - 3) + '...';
  }
  
  return description;
};

export const generateProductKeywords = (product) => {
  const keywords = [];
  
  // Add product name
  if (product.name) {
    keywords.push(product.name.toLowerCase());
  }
  
  // Add category
  if (product.category) {
    keywords.push(product.category.toLowerCase());
    keywords.push(`buy ${product.category.toLowerCase()} online`);
  }
  
  // Add brand
  if (product.brand) {
    keywords.push(product.brand.toLowerCase());
  }
  
  // Add type
  if (product.type) {
    keywords.push(product.type.toLowerCase());
  }
  
  // Add country
  if (product.country) {
    keywords.push(`${product.country.toLowerCase()} ${product.category || 'liquor'}`);
  }
  
  // Add generic keywords
  keywords.push('liquor online', 'liquor delivery', 'premium spirits', 'Canada liquor store');
  
  // Remove duplicates and join
  return [...new Set(keywords)].join(', ');
};

export const cleanTextForSEO = (text) => {
  if (!text) return '';
  
  return text
    .replace(/[^\w\s-]/g, '') // Remove special characters except hyphens
    .replace(/\s+/g, ' ') // Replace multiple spaces with single space
    .trim();
}; 