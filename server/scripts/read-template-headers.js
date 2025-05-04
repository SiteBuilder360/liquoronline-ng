const XLSX = require('../utils/sheetjsWrapper');
const path = require('path');
const fs = require('fs');

// Path to the template Excel file
const templatePath = path.join(__dirname, '..', 'format', 'B Test Website Prod Import May 3 2025.xlsx');

// Check if the file exists
if (fs.existsSync(templatePath)) {
  try {
    // Read the Excel file
    const workbook = XLSX.readFile(templatePath);
    
    // Get the first worksheet
    const worksheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[worksheetName];
    
    // Convert to JSON with header row
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    
    if (data.length > 0) {
      console.log('Template headers:');
      console.log(JSON.stringify(data[0], null, 2));
    } else {
      console.log('No data found in the template');
    }
  } catch (error) {
    console.error('Error reading Excel template:', error);
  }
} else {
  console.log('Template file not found at:', templatePath);
} 