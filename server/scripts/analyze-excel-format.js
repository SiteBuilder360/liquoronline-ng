const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

// Path to the Excel format file
const formatFilePath = path.join(__dirname, 'format', 'New_Liquor_Website_Upload_Format_April_30_2025_format.xlsx');

// Analyze Excel file
function analyzeExcelFormat() {
  console.log(`Analyzing Excel format file: ${formatFilePath}`);
  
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
    
    // Get headers (first row)
    const data = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
    const headers = data[0];
    
    console.log('Excel Headers:', headers);
    
    // Get sample data (first few rows)
    const sampleRows = data.slice(1, 3); // Get 2 sample rows
    console.log('\nSample Data:');
    sampleRows.forEach((row, index) => {
      console.log(`Row ${index + 1}:`, row);
    });
    
    return { headers, sampleRows };
  } catch (error) {
    console.error('Error analyzing Excel format:', error);
  }
}

// Execute the analysis
analyzeExcelFormat();

// Export the function for use in other modules
module.exports = { analyzeExcelFormat }; 