const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');
const { normalizeProducts } = require('../utils/productNormalizer');

// Path to the Excel format file
const formatFilePath = path.join(__dirname, 'format', 'New_Liquor_Website_Upload_Format_April_30_2025_format.xlsx');

function testProductNormalizer() {
  console.log(`Testing Product Normalizer with Excel file: ${formatFilePath}`);
  
  try {
    // Check if file exists
    if (!fs.existsSync(formatFilePath)) {
      console.error('Format file does not exist:', formatFilePath);
      return;
    }
    
    // Read Excel file
    const workbook = XLSX.readFile(formatFilePath);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Get data as JSON
    const excelProducts = XLSX.utils.sheet_to_json(worksheet);
    console.log(`Read ${excelProducts.length} products from Excel`);
    
    // Get sample product before normalization
    const sampleBefore = excelProducts[0];
    console.log("\nSample Product Before Normalization:");
    console.log("ID:", sampleBefore.id || sampleBefore.ID || sampleBefore.SKU);
    console.log("Name:", sampleBefore.name || sampleBefore.post_title);
    console.log("Price:", sampleBefore.price || sampleBefore.regular_price);
    console.log("SKU:", sampleBefore.sku || sampleBefore.SKU);
    
    // Normalize products
    const normalizedProducts = normalizeProducts(excelProducts);
    console.log(`\nNormalized ${normalizedProducts.length} products`);
    
    // Get sample product after normalization
    const sampleAfter = normalizedProducts[0];
    console.log("\nSample Product After Normalization:");
    console.log("ID:", sampleAfter.id);
    console.log("Name:", sampleAfter.name);
    console.log("Price:", sampleAfter.price);
    console.log("SKU:", sampleAfter.sku);
    
    // Check for required fields
    const requiredFields = ['id', 'name', 'price', 'sku'];
    const missingFields = [];
    
    normalizedProducts.forEach((product, index) => {
      const productMissingFields = requiredFields.filter(field => {
        return product[field] === undefined || product[field] === null || product[field] === '';
      });
      
      if (productMissingFields.length > 0) {
        missingFields.push({
          index: index + 1,
          missingFields: productMissingFields,
          product: {
            id: product.id || 'MISSING',
            name: product.name || 'MISSING',
            price: product.price || 'MISSING',
            sku: product.sku || 'MISSING'
          }
        });
      }
    });
    
    if (missingFields.length > 0) {
      console.error(`\n⚠️ Found ${missingFields.length} products with missing required fields:`);
      missingFields.forEach(item => {
        console.error(`Product #${item.index}:`);
        console.error(`  Missing: ${item.missingFields.join(', ')}`);
        console.error(`  Details: ${JSON.stringify(item.product)}`);
      });
    } else {
      console.log(`\n✅ All ${normalizedProducts.length} products have the required fields!`);
    }
    
    return { excelProducts, normalizedProducts };
  } catch (error) {
    console.error('Error testing product normalizer:', error);
  }
}

// Execute the test
testProductNormalizer(); 