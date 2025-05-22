import { useState, useRef, useEffect } from 'react';
import { ArrowUpTrayIcon, CheckCircleIcon, ExclamationCircleIcon } from '@heroicons/react/24/outline';
import { useTaxonomy } from '../../context/TaxonomyContext';

const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

function ExcelFileAppender() {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState(null);
  const [success, setSuccess] = useState(false);
  const [stats, setStats] = useState(null);
  
  // Get taxonomy context for refreshing after upload
  const { refreshTaxonomies } = useTaxonomy();

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    // Check if file is an Excel file
    const fileExtension = selectedFile.name.split('.').pop().toLowerCase();
    if (fileExtension !== 'xlsx' && fileExtension !== 'xls') {
      setError('Please upload an Excel file (.xlsx or .xls)');
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setError(null);
    setValidationErrors(null);
    setSuccess(false);
  };

  const handleUpload = async () => {
    if (!file) {
      setError('Please select a file to upload');
      return;
    }

    setLoading(true);
    setError(null);
    setValidationErrors(null);
    setSuccess(false);
    setStats(null);

    try {
      const formData = new FormData();
      formData.append('excelFile', file);

      const response = await fetch(`${API_URL}/products/append`, {
        method: 'POST',
        body: formData,
      });

      // Log response headers and status for debugging
      console.log('Response status:', response.status);
      console.log('Response headers:', [...response.headers.entries()]);

      let result;
      try {
        result = await response.json();
      } catch (jsonError) {
        console.error('JSON parsing error:', jsonError);
        // Handle the specific JSON parsing error
        if (jsonError instanceof SyntaxError && jsonError.message.includes('Unexpected end of JSON input')) {
          throw new Error(
            'Server response was incomplete. This might be due to the file size being too large or a server timeout. ' +
            'Try uploading a smaller file or contact support.'
          );
        }
        // Re-throw other JSON parsing errors
        throw jsonError;
      }

      if (!response.ok) {
        // Check if this is a validation error with details
        if (result.details) {
          if (result.details.missingFields) {
            // Handle missing fields error
            setValidationErrors({
              type: 'missingFields',
              message: result.details.message,
              fields: result.details.missingFields
            });
          } else if (result.details.validationResults && result.details.invalidProducts) {
            // Handle new product validation results from our normalizer
            setValidationErrors({
              type: 'dataValidation',
              message: result.details.message || 'Some products contain invalid data that cannot be saved to MongoDB',
              errorCount: result.details.errorCount || 0,
              totalProducts: result.details.totalProducts || 0,
              invalidProducts: result.details.invalidProducts || []
            });
          } else if (result.details.validationErrors) {
            // Handle MongoDB validation errors
            setValidationErrors({
              type: 'mongoValidation',
              message: result.details.message || 'Database validation failed',
              errors: result.details.validationErrors
            });
          } else if (result.details.invalidProducts) {
            // Handle old-style invalid products error
            setValidationErrors({
              type: 'invalidProducts',
              message: result.details.message,
              products: result.details.invalidProducts
            });
          } else {
            // Generic error with details
            throw new Error(result.details.message || result.error);
          }
        } else {
          // Generic error without details
          throw new Error(result.error || 'Failed to upload file');
        }
      } else {
        setSuccess(true);
        setStats(result.stats);
        
        // Refresh taxonomy context to get the latest data
        await refreshTaxonomies();
        
        // Dispatch a custom event to notify other components of the taxonomy update
        window.dispatchEvent(new Event('excelUploadComplete'));
        
        setFile(null);
        
        // Reset file input
        const fileInput = document.getElementById('excel-file-input-appender');
        if (fileInput) fileInput.value = '';
      }
    } catch (err) {
      console.error('Error uploading Excel file:', err);
      setError(err.message || 'Failed to upload Excel file');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-md">
      <h2 className="text-xl font-bold mb-4">Append Products from Excel File</h2>
      <p className="text-gray-600 mb-6">
        Upload an Excel file to add new products to the existing database. Only products with unique SKUs will be added; duplicates will be skipped.
      </p>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Select Excel File (.xlsx or .xls)
        </label>
        <input
          id="excel-file-input-appender"
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500
            file:mr-4 file:py-2 file:px-4
            file:rounded-md file:border-0
            file:text-sm file:font-semibold
            file:bg-green-50 file:text-green-700
            hover:file:bg-green-100"
          disabled={loading}
        />
      </div>

      {error && (
        <div className="mb-4 p-2 bg-red-50 border border-red-200 text-red-600 rounded-md">
          {error}
        </div>
      )}

      {validationErrors && (
        <div className="mb-4 p-4 bg-amber-50 border border-amber-200 text-amber-800 rounded-md">
          <div className="flex items-center mb-2">
            <ExclamationCircleIcon className="h-5 w-5 mr-2 text-amber-600" />
            <h3 className="font-semibold">Validation Failed</h3>
          </div>
          
          <p className="mb-2">{validationErrors.message}</p>
          
          {validationErrors.type === 'missingFields' && validationErrors.fields && (
            <div className="mt-2">
              <h4 className="font-medium text-sm mb-1">Missing Fields:</h4>
              <ul className="list-disc pl-5 text-sm space-y-1">
                {validationErrors.fields.map((field, index) => (
                  <li key={index}>{field}</li>
                ))}
              </ul>
            </div>
          )}
          
          {validationErrors.type === 'dataValidation' && validationErrors.invalidProducts && (
            <div className="mt-2">
              <h4 className="font-medium text-sm mb-1">
                Found {validationErrors.errorCount} products with data issues 
                (out of {validationErrors.totalProducts} total products)
              </h4>
              <div className="my-2 text-sm">
                <p>Please fix these issues in your Excel file before uploading again. Common solutions:</p>
                <ul className="list-disc pl-5 mt-1 text-xs text-amber-700">
                  <li>Make sure price and cost fields contain only numbers (no text)</li>
                  <li>Make sure stock quantities are numeric values</li>
                  <li>If a field should be numeric, remove any text from those cells</li>
                  <li>Use the reference Excel format as a guide</li>
                </ul>
              </div>
              <div className="max-h-60 overflow-y-auto border border-amber-200 rounded-md mt-2">
                {validationErrors.invalidProducts.map((issue, index) => (
                  <div key={index} className="p-3 border-b border-amber-200 last:border-b-0 text-sm">
                    <p className="font-medium">
                      Row {issue.index}: {issue.name} (ID: {issue.id})
                    </p>
                    <ul className="list-disc pl-5 mt-1 text-xs text-amber-700">
                      {issue.errors.map((error, i) => (
                        <li key={i}>{error}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {validationErrors.type === 'mongoValidation' && validationErrors.errors && (
            <div className="mt-2">
              <h4 className="font-medium text-sm mb-1">MongoDB Validation Errors:</h4>
              <div className="max-h-60 overflow-y-auto border border-amber-200 rounded-md mt-2">
                {Object.entries(validationErrors.errors).map(([field, message], index) => (
                  <div key={index} className="p-3 border-b border-amber-200 last:border-b-0 text-sm">
                    <p className="font-medium">Field: {field}</p>
                    <p className="text-xs text-amber-700">{message}</p>
                  </div>
                ))}
              </div>
              <div className="mt-2 p-2 bg-blue-50 text-blue-700 text-xs rounded">
                <p>Tip: These errors are usually caused by data type issues in your Excel file. Make sure numeric fields contain only numbers and text fields contain valid text.</p>
              </div>
            </div>
          )}
          
          {validationErrors.type === 'invalidProducts' && validationErrors.products && (
            <div className="mt-2">
              <h4 className="font-medium text-sm mb-1">Products with Issues:</h4>
              <div className="max-h-60 overflow-y-auto border border-amber-200 rounded-md mt-2">
                {validationErrors.products.map((productIssue, index) => (
                  <div key={index} className="p-3 border-b border-amber-200 last:border-b-0 text-sm">
                    <p className="font-medium">{productIssue.product} (Row {productIssue.row})</p>
                    <ul className="list-disc pl-5 mt-1 text-xs text-amber-700">
                      {productIssue.issues.map((issue, i) => (
                        <li key={i}>{issue}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 text-blue-800 rounded-md text-sm">
            <h4 className="font-medium mb-1">Required Excel Format</h4>
            <p>Your Excel file must follow the reference format in <code className="bg-blue-100 px-1 py-0.5 rounded text-xs">server/format/New_Liquor_Website_Upload_Format_April_30_2025_format.xlsx</code></p>
            <p className="mt-1">Please correct the issues and try uploading again.</p>
          </div>
        </div>
      )}

      {success && stats && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-600 rounded-md">
          <div className="flex items-center">
            <CheckCircleIcon className="h-5 w-5 mr-2" />
            <span>
              Excel file processed successfully!
            </span>
          </div>
          
          <div className="mt-3 space-y-2">
            <p><span className="font-medium">Total products in file:</span> {stats.totalProducts}</p>
            <p><span className="font-medium">Products appended:</span> {stats.appendedProducts}</p>
            <p><span className="font-medium">Duplicates skipped:</span> {stats.duplicateProducts}</p>
            <p><span className="font-medium">Total products in database:</span> {stats.totalInDatabase}</p>
          </div>
          
          {stats.taxonomyCounts && (
            <div className="mt-3 pt-3 border-t border-green-200">
              <p className="text-sm font-medium mb-2">Taxonomy data from new products:</p>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-2 text-xs">
                <div className="bg-white p-2 rounded shadow-sm">
                  <span className="font-medium">Categories:</span> {stats.taxonomyCounts.categories}
                </div>
                <div className="bg-white p-2 rounded shadow-sm">
                  <span className="font-medium">Brands:</span> {stats.taxonomyCounts.brands}
                </div>
                <div className="bg-white p-2 rounded shadow-sm">
                  <span className="font-medium">Countries:</span> {stats.taxonomyCounts.countries}
                </div>
                <div className="bg-white p-2 rounded shadow-sm">
                  <span className="font-medium">Varietals:</span> {stats.taxonomyCounts.varietals}
                </div>
                <div className="bg-white p-2 rounded shadow-sm">
                  <span className="font-medium">Types:</span> {stats.taxonomyCounts.types}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      <button
        onClick={handleUpload}
        disabled={!file || loading}
        className={`w-full flex items-center justify-center gap-2 py-2 px-4 rounded-md text-white font-medium ${
          !file || loading
            ? 'bg-gray-300 cursor-not-allowed'
            : 'bg-green-600 hover:bg-green-700'
        }`}
      >
        {loading ? (
          <>
            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>Uploading...</span>
          </>
        ) : (
          <>
            <ArrowUpTrayIcon className="h-5 w-5" />
            <span>Upload and Append</span>
          </>
        )}
      </button>

      <div className="mt-4 text-sm text-gray-500">
        <p className="font-semibold">Important Notes:</p>
        <ul className="list-disc pl-5 mt-1">
          <li>This will <span className="font-medium">add new products</span> to the database, not replace existing ones</li>
          <li>Products with existing SKUs will be skipped (no duplicates will be created)</li>
          <li>Make sure your Excel file follows the correct format</li>
          <li>All required fields must be filled for each product</li>
          <li>Required fields: name, price, stock, category, size, image</li>
          <li>A backup of the current database will be created automatically</li>
          <li>Max file size: 5MB (in production, smaller files recommended)</li>
          <li>New products will be immediately visible on the website after upload</li>
        </ul>
      </div>
    </div>
  );
}

export default ExcelFileAppender; 