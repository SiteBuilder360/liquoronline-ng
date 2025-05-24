import { useState, useEffect } from 'react';
import ExcelFileUploader from '../../components/admin/ExcelFileUploader';
import ExcelFileAppender from '../../components/admin/ExcelFileAppender';
import { getProducts } from '../../data/productLoader';
import { DocumentTextIcon, TableCellsIcon, ArrowDownTrayIcon } from '@heroicons/react/24/outline';
import { useTaxonomy } from '../../context/TaxonomyContext';
import { Link, useNavigate } from 'react-router-dom';
import '../../styles/admin.css';

function ExcelManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [retentionCount, setRetentionCount] = useState(10);
  
  // Get taxonomy context for displaying last updated time
  const { lastUpdated } = useTaxonomy();

  const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

  useEffect(() => {
    document.title = 'Excel Management - Admin Dashboard';
    loadProducts();
    getRetentionCount();
  }, []);

  const loadProducts = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getProducts();
      setProducts(data || []);
    } catch (err) {
      console.error('Error loading products:', err);
      setError('Failed to load products data');
    } finally {
      setLoading(false);
    }
  };

  const getRetentionCount = async () => {
    try {
      const response = await fetch(`${API_URL}/backups/retention`, {
        credentials: 'include'
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch retention count: ${response.status} ${response.statusText}`);
      }
      
      const data = await response.json();
      setRetentionCount(data.retention || 10);
    } catch (err) {
      console.error('Error loading retention count:', err);
      // Default to 10 if there's an error
      setRetentionCount(10);
    }
  };

  const handleDownload = async () => {
    try {
      setDownloading(true);
      
      // Create a link element and trigger download
      const link = document.createElement('a');
      link.href = `${API_URL}/products/download`;
      link.download = 'products.xlsx';
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      setTimeout(() => {
        document.body.removeChild(link);
      }, 100);
    } catch (err) {
      console.error('Error downloading file:', err);
      alert('Failed to download file. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="container mx-auto py-4 sm:py-6 px-3 sm:px-6 md:px-0">
      <h1 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6">Excel Data Management</h1>
      
      <div className="grid grid-cols-1 gap-4 sm:gap-6">
        {/* Current Excel File Actions */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
          <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Current Excel File</h2>
          <div className="flex flex-wrap gap-3 sm:gap-4 items-center">
            <button
              onClick={handleDownload}
              disabled={downloading || loading}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-1.5 sm:py-2 px-3 sm:px-4 rounded flex items-center space-x-1 sm:space-x-2 text-sm sm:text-base disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ArrowDownTrayIcon className="h-4 w-4 sm:h-5 sm:w-5" />
              <span>{downloading ? 'Downloading...' : 'Download Current Products Excel file'}</span>
            </button>
            
            <button
              onClick={loadProducts}
              disabled={loading}
              className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-1.5 sm:py-2 px-3 sm:px-4 rounded flex items-center space-x-1 sm:space-x-2 text-sm sm:text-base disabled:opacity-50"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 sm:h-5 sm:w-5" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
              </svg>
              <span>Refresh Data</span>
            </button>
            
            <div className="text-xs sm:text-sm text-gray-600">
              <span className="font-medium">{products.length}</span> products in database
            </div>
          </div>
          
          {lastUpdated && (
            <div className="mt-3 sm:mt-4 p-2 sm:p-3 bg-green-50 border border-green-200 rounded-md">
              <div className="text-xs sm:text-sm text-green-600">
                <span className="font-medium">Taxonomy Data:</span> Last updated {lastUpdated.toLocaleString()}
              </div>
              <p className="text-xs text-gray-600 mt-1">
                Taxonomy data is automatically updated when you upload a new Excel file.
              </p>
              <p className="text-xs text-blue-600 mt-1 font-medium">
                Downloaded Excel files are generated directly from the MongoDB database with the latest product data.
              </p>
            </div>
          )}
        </div>
        
        {/* Excel File Uploader Section (Replace) */}
        <ExcelFileUploader />
        
        {/* Excel File Appender Section (Append) */}
        <ExcelFileAppender />
        
        {/* Excel File Naming Information */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
          <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Excel File Naming Notes</h2>
          <div className="text-xs sm:text-sm text-gray-700 space-y-2">
            <p>
              <span className="font-medium">The filename doesn't matter:</span> When you upload an Excel file, the system 
              doesn't care about the original filename. It will always replace the current 
              <code className="px-1 py-0.5 bg-gray-100 rounded text-xs">server/public/products.xlsx</code> file.
            </p>
            <p>
              <span className="font-medium">Only file content matters:</span> The system validates the actual content of the file, 
              not the filename. Make sure all required fields and data are present regardless of what you name the file.
            </p>
            <p>
              <span className="font-medium">Backup is automatic:</span> A backup of the current Excel file is automatically created 
              before replacement, stored securely in MinIO S3 cloud storage with a 
              timestamp. Only the {retentionCount} most recent backups are kept to save storage space. You can access and download backups from the
              <Link to="/admin/dashboard/backups" className="text-blue-600 hover:text-blue-800 px-1">Backup Files</Link> 
              page.
            </p>
            <p>
              <span className="font-medium">Taxonomy is automatic:</span> When you upload a new Excel file, the system automatically
              extracts taxonomy data (categories, brands, countries, varietals) and updates the database.
            </p>
            <p className="bg-blue-50 p-2 rounded border border-blue-200 text-blue-800">
              <span className="font-medium">Two ways to update products:</span> 
              <ul className="mt-1 ml-2 list-disc pl-3">
                <li><span className="font-medium">Replace:</span> Use "Upload and Replace" to completely replace all products with new data.</li>
                <li><span className="font-medium">Append:</span> Use "Upload and Append" to add new products while keeping existing ones (duplicates by SKU are skipped).</li>
              </ul>
            </p>
          </div>
        </div>
        
        {/* Excel Format Guide Section */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
          <div className="flex justify-between items-center mb-3 sm:mb-4">
            <h2 className="text-lg sm:text-xl font-bold">Excel Format Guide</h2>
            <button 
              onClick={() => setShowGuide(!showGuide)}
              className="text-blue-600 hover:text-blue-800 text-xs sm:text-sm font-medium"
            >
              {showGuide ? 'Hide Guide' : 'Show Guide'}
            </button>
          </div>
          
          {showGuide && (
            <div className="mt-3 sm:mt-4 text-xs sm:text-sm">
              <div className="mb-4 sm:mb-6">
                <h3 className="font-semibold text-base sm:text-lg mb-2 flex items-center">
                  <DocumentTextIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-blue-500" />
                  Required Excel Structure
                </h3>
                <p className="mb-3">
                  The uploaded Excel file must match the reference format in <code className="px-1 py-0.5 bg-gray-100 rounded text-xs">server/format/New_Liquor_Website_Upload_Format_April_30_2025_format.xlsx</code>. 
                  This ensures compatibility with both the file storage and MongoDB database.
                </p>
                <div className="p-3 bg-yellow-50 border border-yellow-200 text-yellow-800 rounded mb-4">
                  <p className="font-medium">Important Format Note:</p>
                  <p>Your Excel file should match the exact format of the reference template to ensure successful upload to MongoDB. 
                  The system will automatically normalize some fields (like generating missing IDs or SKUs), but 
                  following the template format is highly recommended to avoid data issues.</p>
                </div>
                
                <div className="bg-gray-50 p-3 sm:p-4 rounded-md">
                  <h4 className="font-medium mb-2">Required Fields</h4>
                  <p className="text-gray-600 mb-2">
                    Each product must have the following fields filled. The system accepts alternative field names for compatibility.
                  </p>
                  <ul className="list-disc pl-4 sm:pl-5 space-y-1 sm:space-y-2">
                    <li>
                      <span className="font-medium">Name:</span> 
                      <span className="text-gray-600"> Either 'name' or 'post_title'</span>
                    </li>
                    <li>
                      <span className="font-medium">Price:</span> 
                      <span className="text-gray-600"> Either 'regular_price' or 'price'</span>
                    </li>
                    <li>
                      <span className="font-medium">Stock:</span> 
                      <span className="text-gray-600"> Either 'stock' or 'stock_quantity'</span>
                    </li>
                    <li>
                      <span className="font-medium">Category:</span> 
                      <span className="text-gray-600"> Either 'category' or 'tax:product_cat'</span>
                    </li>
                    <li>
                      <span className="font-medium">Size:</span> 
                      <span className="text-gray-600"> Either 'size' (with lowercase "ml" suffix) or 'attribute:pa_product-volume' (with uppercase "ML")</span>
                    </li>
                    <li>
                      <span className="font-medium">Image:</span> 
                      <span className="text-gray-600"> Either 'image', 'image_url', or 'images'</span>
                    </li>
                    <li>
                      <span className="font-medium">ID/SKU:</span> 
                      <span className="text-gray-600"> Either 'id', 'ID', or 'SKU' (at least one should be present for identification)</span>
                    </li>
                  </ul>
                </div>
              </div>
              
              <div>
                <h3 className="font-semibold text-base sm:text-lg mb-2 flex items-center">
                  <TableCellsIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-2 text-blue-500" />
                  Sample Excel Format
                </h3>
                <p className="mb-3">
                  Your Excel file should have headers in the first row for each required field. 
                  Here's an example of how your Excel data should be structured:
                </p>
                
                <div className="overflow-x-auto -mx-4 sm:mx-0">
                  <div className="inline-block min-w-full align-middle px-4 sm:px-0">
                    <table className="min-w-full border border-gray-200">
                      <thead>
                        <tr className="bg-gray-50">
                          <th className="py-1.5 sm:py-2 px-2 sm:px-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">name</th>
                          <th className="py-1.5 sm:py-2 px-2 sm:px-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">regular_price</th>
                          <th className="py-1.5 sm:py-2 px-2 sm:px-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">stock</th>
                          <th className="py-1.5 sm:py-2 px-2 sm:px-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">category</th>
                          <th className="py-1.5 sm:py-2 px-2 sm:px-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">size</th>
                          <th className="py-1.5 sm:py-2 px-2 sm:px-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">image_url</th>
                          <th className="py-1.5 sm:py-2 px-2 sm:px-3 border-b text-left text-xs font-medium text-gray-500 uppercase tracking-wider">brand</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        <tr>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">Johnny Walker Black Label</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">45.99</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">100</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">Whisky</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">750ml</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">https://example.com/images/jwblack.jpg</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">Johnny Walker</td>
                        </tr>
                        <tr>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">Grey Goose Vodka</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">29.99</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">75</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">Vodka</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">1000ml</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">https://example.com/images/greygoose.jpg</td>
                          <td className="py-1.5 sm:py-2 px-2 sm:px-3 text-xs sm:text-sm">Grey Goose</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
                
                <div className="mt-4 p-2 sm:p-3 bg-blue-50 border border-blue-200 text-blue-700 rounded-md text-xs sm:text-sm">
                  <p className="font-medium">Tips:</p>
                  <ul className="list-disc pl-4 sm:pl-5 mt-1">
                    <li>Use a spreadsheet application (Excel, Google Sheets) to create your file</li>
                    <li>Export as .xlsx format for best compatibility</li>
                    <li>Ensure all required fields have values for every product</li>
                    <li>Image URLs should be fully qualified URLs to publicly accessible images</li>
                    <li>Numeric values (price, stock) should not include currency symbols</li>
                    <li>For size, include the lowercase "ml" suffix (e.g., 750ml)</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
        
        {/* Current Data Summary Section */}
        <div className="bg-white p-4 sm:p-6 rounded-lg shadow-md">
          <h2 className="text-lg sm:text-xl font-bold mb-3 sm:mb-4">Current Product Data</h2>
          
          {loading ? (
            <div className="flex justify-center py-6 sm:py-8">
              <svg className="animate-spin h-6 w-6 sm:h-8 sm:w-8 text-blue-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            </div>
          ) : error ? (
            <div className="p-3 sm:p-4 bg-red-50 text-red-600 rounded-md text-xs sm:text-sm">
              {error}
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="bg-blue-50 p-3 sm:p-4 rounded-md flex-1">
                  <div className="text-xs sm:text-sm text-blue-600 font-medium">Total Products</div>
                  <div className="text-xl sm:text-3xl font-bold">{products.length}</div>
                </div>
                
                <div className="bg-green-50 p-3 sm:p-4 rounded-md flex-1">
                  <div className="text-xs sm:text-sm text-green-600 font-medium">Categories</div>
                  <div className="text-xl sm:text-3xl font-bold">
                    {new Set(products.map(p => p.category || p['tax:product_cat']).filter(Boolean)).size}
                  </div>
                </div>
                
                <div className="bg-purple-50 p-3 sm:p-4 rounded-md flex-1">
                  <div className="text-xs sm:text-sm text-purple-600 font-medium">Brands</div>
                  <div className="text-xl sm:text-3xl font-bold">
                    {new Set(products.map(p => p.brand || p['tax:product_brand']).filter(Boolean)).size}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ExcelManagement; 