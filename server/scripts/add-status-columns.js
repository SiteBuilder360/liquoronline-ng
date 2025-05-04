/**
 * Script to add status columns to Excel template
 * 
 * This script adds the following columns to the Excel template:
 * - isHot
 * - isLimitedEdition
 * - isRecommended
 * - isSpecial
 * - isTrending
 */

const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

// Path to the Excel file
const SOURCE_FILE_PATH = path.join(__dirname, '..', 'format', 'B Test Website Prod Import May 3 2025.xlsx');
const OUTPUT_FILE_PATH = path.join(__dirname, '..', 'format', 'B Test Website Prod Import May 3 2025_Updated.xlsx');

console.log(`Reading Excel file from: ${SOURCE_FILE_PATH}`);

// Columns to add if they don't exist
const COLUMNS_TO_ADD = [
  'isHot',
  'isLimitedEdition',
  'isRecommended',
  'isSpecial', 
  'isTrending'
];

async function addStatusColumns() {
  try {
    // Check if file exists
    if (!fs.existsSync(SOURCE_FILE_PATH)) {
      console.error(`Source file does not exist: ${SOURCE_FILE_PATH}`);
      return;
    }
    
    // Read Excel file
    const workbook = XLSX.readFile(SOURCE_FILE_PATH);
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    
    // Convert to JSON
    const products = XLSX.utils.sheet_to_json(worksheet);
    console.log(`Read ${products.length} products from Excel`);
    
    // Get all existing columns
    const existingColumns = new Set();
    if (products.length > 0) {
      Object.keys(products[0]).forEach(column => {
        existingColumns.add(column);
      });
    }
    
    console.log('Existing columns:', Array.from(existingColumns));
    
    // Add missing columns with default values
    const columnsAdded = [];
    COLUMNS_TO_ADD.forEach(column => {
      if (!existingColumns.has(column)) {
        products.forEach(product => {
          product[column] = false;
        });
        columnsAdded.push(column);
      }
    });
    
    // Only proceed if there are columns to add
    if (columnsAdded.length === 0) {
      console.log('All required columns already exist in the Excel file.');
      return;
    }
    
    console.log(`Added ${columnsAdded.length} new columns: ${columnsAdded.join(', ')}`);
    
    // Convert back to worksheet
    const newWorksheet = XLSX.utils.json_to_sheet(products);
    
    // Create a new workbook and add the worksheet
    const newWorkbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(newWorkbook, newWorksheet, sheetName);
    
    // Write to file
    XLSX.writeFile(newWorkbook, OUTPUT_FILE_PATH);
    console.log(`Saved updated Excel file to: ${OUTPUT_FILE_PATH}`);
    
    return {
      success: true,
      columnsAdded,
      productCount: products.length
    };
  } catch (error) {
    console.error('Error updating Excel file:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

// Execute the function if this script is run directly
if (require.main === module) {
  addStatusColumns().then(result => {
    if (result.success) {
      console.log('Excel file updated successfully!');
    } else {
      console.error('Failed to update Excel file:', result.error);
    }
  });
}

module.exports = { addStatusColumns }; 