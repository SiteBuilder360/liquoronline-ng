/**
 * Product Normalizer Utility
 * 
 * This module normalizes product data from Excel format to match MongoDB schema requirements.
 * It ensures required fields are present and handles field name variations.
 */

/**
 * Safely converts a value to a number, returning default if conversion fails
 * @param {*} value - The value to convert
 * @param {number} defaultValue - Default value if conversion fails
 * @returns {number} - The converted number or default value
 */
function safeNumberConversion(value, defaultValue = 0) {
  if (value === undefined || value === null || value === '') {
    return defaultValue;
  }
  
  // If it's already a number, return it
  if (typeof value === 'number' && !isNaN(value)) {
    return value;
  }
  
  // If it's a string, try to convert it
  if (typeof value === 'string') {
    // Remove any currency symbols and commas
    const cleanValue = value.replace(/[$£€,]/g, '').trim();
    const parsed = parseFloat(cleanValue);
    
    if (!isNaN(parsed)) {
      return parsed;
    }
  }
  
  // If conversion failed, return the default
  return defaultValue;
}

/**
 * Safely converts a value to a string and trims it
 * @param {*} value - The value to convert and trim
 * @returns {string} - The trimmed string or empty string if value is undefined/null
 */
function safeStringTrim(value) {
  if (value === undefined || value === null) {
    return '';
  }
  
  // Convert to string if it's not already
  const strValue = String(value);
  return strValue.trim();
}

/**
 * Safely checks if a value exists and is a non-empty string after trimming
 * @param {*} value - The value to check
 * @returns {boolean} - True if value exists and is non-empty after trimming
 */
function isNonEmptyString(value) {
  if (value === undefined || value === null) {
    return false;
  }
  
  return String(value).trim() !== '';
}

/**
 * Normalizes product data from Excel format to match MongoDB schema requirements
 * @param {Object} product - The product object from Excel
 * @returns {Object} - Normalized product object ready for MongoDB
 */
function normalizeProduct(product) {
  // Create a new object to store the normalized product
  const normalizedProduct = { ...product };
  
  // Generate ID if missing (required field)
  if (!normalizedProduct.id) {
    // Use the SKU or ID if available, otherwise generate a random ID
    normalizedProduct.id = normalizedProduct.SKU || 
                          normalizedProduct.ID || 
                          `PROD-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  }
  
  // Generate SKU if missing (required field)
  if (!normalizedProduct.sku) {
    normalizedProduct.sku = normalizedProduct.SKU || 
                          `SKU-${normalizedProduct.id || Date.now()}`;
  }
  
  // Set name (required field) - fallback to post_title if name is missing
  if (!normalizedProduct.name && normalizedProduct.post_title) {
    normalizedProduct.name = normalizedProduct.post_title;
  } else if (!normalizedProduct.name) {
    // If both name and post_title are missing, generate a placeholder name
    normalizedProduct.name = `Product ${normalizedProduct.id || normalizedProduct.sku}`;
  }
  
  // Set price (required field) - safely convert to number
  if (normalizedProduct.price === undefined || normalizedProduct.price === null) {
    // Try to use regular_price if price is missing
    if (normalizedProduct.regular_price !== undefined && normalizedProduct.regular_price !== null) {
      normalizedProduct.price = safeNumberConversion(normalizedProduct.regular_price);
    } else {
      // Set a default price if both price and regular_price are missing
      normalizedProduct.price = 0;
    }
  } else {
    // Ensure price is a number
    normalizedProduct.price = safeNumberConversion(normalizedProduct.price);
  }
  
  // Set regular_price if undefined
  if (normalizedProduct.regular_price === undefined || normalizedProduct.regular_price === null) {
    normalizedProduct.regular_price = normalizedProduct.price;
  } else {
    normalizedProduct.regular_price = safeNumberConversion(normalizedProduct.regular_price);
  }
  
  // Safely convert cost_price to number
  if (normalizedProduct.cost_price !== undefined) {
    normalizedProduct.cost_price = safeNumberConversion(normalizedProduct.cost_price);
  }
  
  // Safely convert sale_price to number
  if (normalizedProduct.sale_price !== undefined) {
    normalizedProduct.sale_price = safeNumberConversion(normalizedProduct.sale_price);
  }
  
  // Set stock (convert to number if it's a string)
  if (normalizedProduct.stock !== undefined) {
    normalizedProduct.stock = safeNumberConversion(normalizedProduct.stock, 0);
  } else if (normalizedProduct.stock_quantity !== undefined) {
    normalizedProduct.stock = safeNumberConversion(normalizedProduct.stock_quantity, 0);
  } else {
    // Default to 0 if both stock and stock_quantity are missing
    normalizedProduct.stock = 0;
  }
  
  // Also set stock_quantity for consistency
  normalizedProduct.stock_quantity = normalizedProduct.stock;
  
  // Handle taxonomy field variations
  
  // Category: check all possible field names and prioritize
  if (!isNonEmptyString(normalizedProduct.category)) {
    if (isNonEmptyString(normalizedProduct['tax:product_cat'])) {
      normalizedProduct.category = safeStringTrim(normalizedProduct['tax:product_cat']);
    }
  } else {
    normalizedProduct.category = safeStringTrim(normalizedProduct.category);
  }
  
  // Brand: check all possible field names
  if (!isNonEmptyString(normalizedProduct.brand)) {
    if (isNonEmptyString(normalizedProduct['TAX:PRODUCT_BRAND'])) {
      normalizedProduct.brand = safeStringTrim(normalizedProduct['TAX:PRODUCT_BRAND']);
    } else if (isNonEmptyString(normalizedProduct['tax:product_brand'])) {
      normalizedProduct.brand = safeStringTrim(normalizedProduct['tax:product_brand']);
    }
  } else {
    normalizedProduct.brand = safeStringTrim(normalizedProduct.brand);
  }
  
  // Country: check all possible field names
  if (!isNonEmptyString(normalizedProduct.country)) {
    if (isNonEmptyString(normalizedProduct['tax:Country'])) {
      normalizedProduct.country = safeStringTrim(normalizedProduct['tax:Country']);
    } else if (isNonEmptyString(normalizedProduct['tax:country'])) {
      normalizedProduct.country = safeStringTrim(normalizedProduct['tax:country']);
    }
  } else {
    normalizedProduct.country = safeStringTrim(normalizedProduct.country);
  }
  
  // Varietal: check all possible field names
  if (!isNonEmptyString(normalizedProduct.varietal)) {
    if (isNonEmptyString(normalizedProduct['ADD tax:wine_varietal'])) {
      normalizedProduct.varietal = safeStringTrim(normalizedProduct['ADD tax:wine_varietal']);
    } else if (isNonEmptyString(normalizedProduct['tax:wine_varietal'])) {
      normalizedProduct.varietal = safeStringTrim(normalizedProduct['tax:wine_varietal']);
    }
  } else {
    normalizedProduct.varietal = safeStringTrim(normalizedProduct.varietal);
  }
  
  // Type: check all possible field names
  if (!isNonEmptyString(normalizedProduct.type)) {
    if (isNonEmptyString(normalizedProduct['tax:type'])) {
      normalizedProduct.type = safeStringTrim(normalizedProduct['tax:type']);
    } else if (isNonEmptyString(normalizedProduct['tax:product_type'])) {
      normalizedProduct.type = safeStringTrim(normalizedProduct['tax:product_type']);
    }
  } else {
    normalizedProduct.type = safeStringTrim(normalizedProduct.type);
  }
  
  // Copy image URL if needed
  if (!normalizedProduct.image && normalizedProduct.image_url) {
    normalizedProduct.image = normalizedProduct.image_url;
  } else if (!normalizedProduct.image && normalizedProduct.images) {
    normalizedProduct.image = normalizedProduct.images;
  }
  
  // Ensure boolean fields are actually booleans
  ['isHot', 'isSpecial', 'isLimitedEdition', 'isRecommended', 'isTrending'].forEach(field => {
    if (normalizedProduct[field] !== undefined) {
      // Convert string 'true'/'false' to boolean if needed
      if (typeof normalizedProduct[field] === 'string') {
        normalizedProduct[field] = normalizedProduct[field].toLowerCase() === 'true';
      } 
      // Convert numeric 1/0 to boolean if needed
      else if (typeof normalizedProduct[field] === 'number') {
        normalizedProduct[field] = normalizedProduct[field] !== 0;
      }
    }
  });
  
  // Ensure numeric fields are properly set
  const numericFields = ['weight', 'alcohol'];
  numericFields.forEach(field => {
    if (normalizedProduct[field] !== undefined) {
      normalizedProduct[field] = safeNumberConversion(normalizedProduct[field]);
    }
  });
  
  return normalizedProduct;
}

/**
 * Normalize an array of products
 * @param {Array} products - Array of products from Excel
 * @returns {Array} - Array of normalized products
 */
function normalizeProducts(products) {
  return products.map(normalizeProduct);
}

/**
 * Validates products for data issues that might cause MongoDB errors
 * @param {Array} products - Array of normalized products
 * @returns {Object} - Validation results with errors and valid products
 */
function validateProducts(products) {
  const errors = [];
  const validProducts = [];
  
  products.forEach((product, index) => {
    const productErrors = [];
    
    // Check for critical fields that must be valid for MongoDB
    if (!product.name) {
      productErrors.push(`Missing name`);
    }
    
    if (isNaN(product.price)) {
      productErrors.push(`Invalid price: ${product.price}`);
    }
    
    if (isNaN(product.stock)) {
      productErrors.push(`Invalid stock: ${product.stock}`);
    }
    
    // Add row index for easier identification
    if (productErrors.length > 0) {
      errors.push({
        index: index + 1, // +1 for human-readable row number (Excel starts at 1)
        id: product.id || product.SKU || `Row ${index + 1}`,
        name: product.name || `Unknown Product`,
        errors: productErrors
      });
    } else {
      validProducts.push(product);
    }
  });
  
  return {
    success: errors.length === 0,
    totalProducts: products.length,
    validProducts,
    invalidProducts: errors,
    errorCount: errors.length
  };
}

module.exports = {
  normalizeProduct,
  normalizeProducts,
  validateProducts,
  safeNumberConversion
}; 