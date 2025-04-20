import ExcelJS from 'exceljs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Define the paths
const sourcePath = path.join(__dirname, 'src/data/products.xlsx');
const outputPath = path.join(__dirname, 'src/data/products.xlsx');

console.log(`Reading Excel file from ${sourcePath}`);

// Function to add trending data
async function addTrendingField() {
  try {
    // Read the Excel file
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(sourcePath);
    
    // Get the first worksheet
    const worksheet = workbook.getWorksheet(1);
    
    // Get the headers to check if isTrending already exists
    const headers = worksheet.getRow(1).values;
    const isTrendingIndex = headers.findIndex(header => header === 'isTrending');
    
    if (isTrendingIndex === -1) {
      // isTrending doesn't exist, we need to add it
      
      // Add the header at the end
      const headerRow = worksheet.getRow(1);
      const newColumnIndex = headerRow.cellCount + 1;
      headerRow.getCell(newColumnIndex).value = 'isTrending';
      
      // Get total row count (excluding header)
      const rowCount = worksheet.rowCount - 1;
      console.log(`Adding isTrending field to ${rowCount} products`);
      
      // Add random True/False values, ~25% true
      let trendingCount = 0;
      for (let i = 2; i <= worksheet.rowCount; i++) {
        const row = worksheet.getRow(i);
        const isTrending = Math.random() < 0.25;
        row.getCell(newColumnIndex).value = isTrending;
        
        if (isTrending) {
          trendingCount++;
        }
      }
      
      // Ensure at least 8 products are trending
      const minTrending = 8;
      if (trendingCount < minTrending) {
        // Collect indices of non-trending products
        const nonTrendingIndices = [];
        for (let i = 2; i <= worksheet.rowCount; i++) {
          const row = worksheet.getRow(i);
          if (!row.getCell(newColumnIndex).value) {
            nonTrendingIndices.push(i);
          }
        }
        
        // Determine how many additional trending products we need
        const additionalNeeded = minTrending - trendingCount;
        
        if (additionalNeeded > 0 && nonTrendingIndices.length >= additionalNeeded) {
          // Randomly select indices to make trending
          const indicesToMakeTrending = [];
          for (let i = 0; i < additionalNeeded; i++) {
            const randomIndex = Math.floor(Math.random() * nonTrendingIndices.length);
            indicesToMakeTrending.push(nonTrendingIndices[randomIndex]);
            nonTrendingIndices.splice(randomIndex, 1); // Remove this index so we don't pick it again
          }
          
          // Make selected products trending
          indicesToMakeTrending.forEach(index => {
            worksheet.getRow(index).getCell(newColumnIndex).value = true;
          });
          
          console.log(`Ensured at least ${minTrending} products are trending`);
          trendingCount += additionalNeeded;
        }
      }
      
      // Save the modified Excel file
      await workbook.xlsx.writeFile(outputPath);
      console.log(`Saved updated Excel file to ${outputPath}`);
      
      // Print summary
      console.log(`Total products: ${rowCount}`);
      console.log(`Trending products: ${trendingCount} (${(trendingCount/rowCount*100).toFixed(1)}%)`);
    } else {
      console.log("isTrending field already exists in the Excel file.");
    }
  } catch (error) {
    console.error("Error processing Excel file:", error);
  }
}

// Run the function
addTrendingField(); 