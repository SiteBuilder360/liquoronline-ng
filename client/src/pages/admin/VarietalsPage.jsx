import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getProducts, deleteProduct } from '../../data/productLoader';
import { useTaxonomy } from '../../context/TaxonomyContext';
import { PencilIcon, TrashIcon, TagIcon } from '@heroicons/react/24/outline';
import TaxonomyAddForm from '../../components/admin/TaxonomyAddForm';
import TaxonomyDeleteButton from '../../components/admin/TaxonomyDeleteButton';
import { useProducts } from '../../context/ProductContext';
import NewProductForm from '../../components/admin/NewProductForm';

// Custom GrapeIcon component since it doesn't exist in heroicons
function GrapeIcon(props) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="1.5" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={props.className}
    >
      <path d="M12 3c0 1.5-1 2-2 2s-2-.5-2-2 1-2 2-2 2 .5 2 2z" />
      <path d="M10 5c-1.5 0-2 1-2 2s.5 2 2 2 2-.5 2-2-1-2-2-2z" />
      <path d="M10 9c-1.5 0-2 1-2 2s.5 2 2 2 2-.5 2-2-1-2-2-2z" />
      <path d="M14 5c1.5 0 2 1 2 2s-.5 2-2 2-2-.5-2-2 1-2 2-2z" />
      <path d="M14 9c1.5 0 2 1 2 2s-.5 2-2 2-2-.5-2-2 1-2 2-2z" />
      <path d="M12 3v2" />
      <path d="M12 16c2 0 4-1 4-4" />
      <path d="M8 12c0 3 2 4 4 4" />
      <path d="M10 20c.5 0 .939-.25 1.346-.654" />
      <path d="M16.5 20c-1.5 0-3-1-3.5-2" />
      <path d="M7.5 20c1.5 0 3-1 3.5-2" />
    </svg>
  );
}

function VarietalsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedVarietal, setSelectedVarietal] = useState(null);
  const { varietals } = useTaxonomy();
  const { refreshProducts } = useProducts();
  const navigate = useNavigate();
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    document.title = 'Varietals - Admin Dashboard';
    loadProducts();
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

  // Function to get products by selected varietal
  const getProductsByVarietal = () => {
    if (!selectedVarietal) return [];
    
    return products.filter(product => {
      // Only use the primary field that matches what's used in the add/edit form
      const productVarietal = product.varietal || '';
      return productVarietal.toLowerCase() === selectedVarietal.toLowerCase();
    });
  };

  const filteredProducts = selectedVarietal ? getProductsByVarietal() : [];

  // Function to handle product edit
  const handleEdit = (productId) => {
    // Find the product to edit
    const productToEdit = products.find(p => {
      // Convert all possible ID variations to strings for comparison
      const productIdStr = String(productId).trim();
      const pIdStr = p.id ? String(p.id).trim() : '';
      const pIDStr = p.ID ? String(p.ID).trim() : '';
      
      return pIdStr === productIdStr || pIDStr === productIdStr;
    });
    
    if (productToEdit) {
      console.log('Editing product:', productToEdit);
      setSelectedProduct(productToEdit);
      setIsEditing(true);
    } else {
      alert(`Product with ID ${productId} not found.`);
      console.error('All products:', products);
      console.error('Product ID being searched:', productId, typeof productId);
    }
  };
  
  // Close edit form
  const handleCloseEditForm = () => {
    setIsEditing(false);
    setSelectedProduct(null);
  };
  
  // Handle product edited
  const handleProductEdited = async () => {
    // Refresh products after edit
    await refreshProducts(true);
    loadProducts();
    setIsEditing(false);
    setSelectedProduct(null);
  };

  // Function to handle product delete
  const handleDelete = async (productId) => {
    if (window.confirm(`Are you sure you want to delete product ${productId}?`)) {
      try {
        setLoading(true);
        // Call the API to delete the product
        const success = await deleteProduct(productId);
        
        if (success) {
          // Show success message
          const successMessage = document.createElement('div');
          successMessage.classList.add('fixed', 'top-4', 'right-4', 'bg-green-100', 'border-l-4', 'border-green-500', 'text-green-700', 'p-4', 'rounded', 'shadow-md', 'z-50');
          successMessage.innerHTML = '<div class="flex"><div class="flex-shrink-0"><svg class="h-5 w-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/></svg></div><div class="ml-3"><p class="text-sm">Product deleted successfully!</p></div></div>';
          document.body.appendChild(successMessage);
          
          // Remove the success message after 3 seconds
          setTimeout(() => {
            if (document.body.contains(successMessage)) {
              document.body.removeChild(successMessage);
            }
          }, 3000);
          
          // Refresh products and reload data
          await refreshProducts(true);
          loadProducts();
        } else {
          alert('Failed to delete product');
        }
      } catch (err) {
        console.error('Error deleting product:', err);
        alert(`Error deleting product: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="container mx-auto py-4 sm:py-6 px-3 sm:px-6 md:px-0">
      {/* Product Edit Form */}
      {isEditing && selectedProduct && (
        <NewProductForm 
          onClose={handleCloseEditForm} 
          onProductAdded={handleProductEdited} 
          product={selectedProduct}
          isEditing={true}
        />
      )}
      
      <div className="flex items-center mb-4 sm:mb-6">
        <GrapeIcon className="h-5 w-5 sm:h-6 sm:w-6 text-purple-500 mr-2" />
        <h1 className="text-xl sm:text-2xl font-bold">Varietals</h1>
      </div>
      
      {loading ? (
        <div className="flex justify-center py-8 sm:py-12">
          <svg className="animate-spin h-8 w-8 text-purple-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      ) : error ? (
        <div className="bg-red-50 p-3 sm:p-4 rounded-md text-red-600 mb-4 sm:mb-6 text-sm">
          {error}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 sm:gap-6">
          {/* Varietals list */}
          <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 h-fit">
            <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4">All Varietals</h2>
            <div className="space-y-1 max-h-[300px] sm:max-h-[600px] overflow-y-auto">
              {varietals.map((varietal, index) => (
                <div key={index} className="flex items-center justify-between">
                  <button
                    onClick={() => setSelectedVarietal(varietal)}
                    className={`flex-grow text-left px-2 sm:px-3 py-1.5 sm:py-2 rounded-md text-xs sm:text-sm ${
                      selectedVarietal === varietal
                        ? 'bg-purple-100 text-purple-700'
                        : 'hover:bg-gray-100'
                    }`}
                  >
                    {varietal}
                  </button>
                  <div className="flex items-center space-x-1 px-1 sm:px-2">
                    <TaxonomyDeleteButton 
                      type="varietals" 
                      name={varietal} 
                      onSuccess={() => {
                        if (selectedVarietal === varietal) {
                          setSelectedVarietal(null);
                        }
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
            
            {/* Add Varietal Form */}
            <TaxonomyAddForm 
              type="varietals" 
              label="Varietal" 
              onSuccess={(newVarietal) => {
                // Select the newly added varietal after it's added
                setTimeout(() => setSelectedVarietal(newVarietal), 300);
              }}
            />
          </div>
          
          {/* Products with selected varietal */}
          <div className="lg:col-span-3">
            {selectedVarietal ? (
              <>
                <div className="bg-white rounded-lg shadow-md p-3 sm:p-4 mb-4">
                  <h2 className="text-base sm:text-lg font-semibold flex flex-wrap items-center gap-2">
                    <span>Products with Varietal: </span>
                    <span className="px-2 sm:px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-xs sm:text-sm">
                      {selectedVarietal}
                    </span>
                    <span className="text-xs sm:text-sm text-gray-500">
                      ({filteredProducts.length} products)
                    </span>
                  </h2>
                </div>
                
                {filteredProducts.length === 0 ? (
                  <div className="bg-yellow-50 p-3 sm:p-4 rounded-md text-yellow-700 text-xs sm:text-sm">
                    No products found with this varietal.
                  </div>
                ) : (
                  <div className="bg-white rounded-lg shadow-md overflow-hidden">
                    <div className="overflow-x-auto -mx-4 sm:mx-0">
                      <div className="inline-block min-w-full align-middle px-4 sm:px-0">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Product
                              </th>
                              <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Category
                              </th>
                              <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Brand
                              </th>
                              <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Price
                              </th>
                              <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Stock
                              </th>
                              <th className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Actions
                              </th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {filteredProducts.map((product, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                                  <div className="flex items-center">
                                    <div className="h-8 w-8 sm:h-10 sm:w-10 flex-shrink-0">
                                      <img 
                                        className="h-8 w-8 sm:h-10 sm:w-10 rounded-md object-cover" 
                                        src={product.image || product.image_url || product.images} 
                                        alt={`Image of ${product.name || product.post_title}`}
                                        onError={(e) => {
                                          e.target.onerror = null;
                                          e.target.src = '/placeholder.png';
                                        }}
                                      />
                                    </div>
                                    <div className="ml-2 sm:ml-4">
                                      <div className="text-xs sm:text-sm font-medium text-gray-900 truncate max-w-[140px] sm:max-w-none">
                                        {product.name || product.post_title}
                                      </div>
                                      <div className="text-xs text-gray-500 hidden sm:block">
                                        {product.varietal || 'Unknown Varietal'}
                                      </div>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                                  <div className="text-xs sm:text-sm text-gray-900">
                                    {product.category || 'Uncategorized'}
                                  </div>
                                </td>
                                <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                                  <div className="text-xs sm:text-sm text-gray-900">
                                    {product.brand || 'Unknown Brand'}
                                  </div>
                                </td>
                                <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                                  <div className="text-xs sm:text-sm text-gray-900">
                                    ${product.regular_price || product.price}
                                  </div>
                                </td>
                                <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                                  <div className="text-xs sm:text-sm text-gray-900">
                                    {product.stock_status === 'outofstock' ? 
                                      <span className="inline-flex items-center px-1.5 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                        Out
                                      </span> : 
                                      <span className={`${
                                        parseInt(product.stock || product.stock_quantity || 0) < 5 
                                          ? 'inline-flex items-center px-1.5 sm:px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800' 
                                          : ''
                                      }`}>
                                        {product.stock || product.stock_quantity || 0}
                                      </span>
                                    }
                                  </div>
                                </td>
                                <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-sm">
                                  <div className="flex items-center space-x-2 sm:space-x-3">
                                    <button
                                      onClick={() => handleEdit(product.id || product.ID)}
                                      className="text-purple-600 hover:text-purple-900"
                                      aria-label="Edit product"
                                    >
                                      <PencilIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </button>
                                    <button
                                      onClick={() => handleDelete(product.id || product.ID)}
                                      className="text-red-600 hover:text-red-900"
                                      aria-label="Delete product"
                                    >
                                      <TrashIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="bg-purple-50 p-4 sm:p-6 rounded-lg text-center">
                <GrapeIcon className="h-10 w-10 sm:h-12 sm:w-12 mx-auto text-purple-500 mb-2 sm:mb-3" />
                <h3 className="text-base sm:text-lg font-medium text-purple-900 mb-1">Select a Varietal</h3>
                <p className="text-xs sm:text-sm text-purple-700">
                  Choose a grape varietal from the list to view products of that variety.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default VarietalsPage; 