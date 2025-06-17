import { useState, useRef, useEffect } from 'react';
import { XMarkIcon, ArrowUpTrayIcon } from '@heroicons/react/24/outline';
import { uploadToMinIO, testMinIOConnection } from '../../utils/minioUpload';
import { 
  addProductToDatabase,
  getProductFieldStructure,
  updateProduct,
  getProducts
} from '../../data/productLoader';
import { useProducts } from '../../context/ProductContext';
import { useTaxonomy } from '../../context/TaxonomyContext';
import '../../styles/admin.css';
import { toast } from 'react-hot-toast';

// Fields that don't need to be shown in the form (auto-generated)
const HIDDEN_FIELDS = [
  'id', 'ID', 'date_created', 'date_modified', 'created_at', 'modified_at',
  'date_created_gmt', 'date_modified_gmt', 'featured', 'bestseller', 'trending',
  'total_sales', 'views', 'ratings_count', 'average_rating', 'image_url', 'in_stock',
  'product_attributes', 'related_ids'
];

// Fields with specific input types
const FIELD_TYPES = {
  // Number fields with decimals
  price: 'number',
  regular_price: 'number',
  cost_price: 'number',
  sale_price: 'number',
  alcohol: 'number',
  
  // Integer number fields (no decimals)
  stock: 'number',
  stock_quantity: 'number',
  
  // Text areas
  description: 'textarea',
  short_description: 'textarea',
  post_excerpt: 'textarea',
  purchase_note: 'textarea',
  
  // Boolean fields (yes/no)
  isHot: 'boolean',
  isLimitedEdition: 'boolean',
  isRecommended: 'boolean',
  isSpecial: 'boolean',
  isTrending: 'boolean',
  
  // Select fields
  stock_status: 'select',
  backorders: 'select',
  tax_status: 'select',
  sold_individually: 'select',
  post_status: 'select',
  comment_status: 'select'  
};

// Options for select fields
const SELECT_OPTIONS = {
  stock_status: [
    { value: 'instock', label: 'In Stock' },
    { value: 'outofstock', label: 'Out of Stock' },
    { value: 'onbackorder', label: 'On Backorder' }
  ],
  backorders: [
    { value: 'no', label: 'No' },
    { value: 'notify', label: 'Allow, but notify customer' },
    { value: 'yes', label: 'Allow' }
  ],
  tax_status: [
    { value: 'taxable', label: 'Taxable' },
    { value: 'shipping', label: 'Shipping only' },
    { value: 'none', label: 'None' }
  ],
  sold_individually: [
    { value: 'no', label: 'No' },
    { value: 'yes', label: 'Yes' }
  ],
  post_status: [
    { value: 'publish', label: 'Published' },
    { value: 'draft', label: 'Draft' },
    { value: 'private', label: 'Private' }
  ],
  comment_status: [
    { value: 'open', label: 'Allow' },
    { value: 'closed', label: 'Disallow' }
  ]
};

const NewProductForm = ({ onClose, onProductAdded, product = null, isEditing = false }) => {
  // Access the product context for global updates
  const { refreshProducts, products } = useProducts();
  
  // Access taxonomy data from context
  const { categories, brands, countries, varietals, types } = useTaxonomy();
  
  // Initial form data structure with common fields
  const [formData, setFormData] = useState({
    name: product?.name || product?.post_title || '',
    post_title: product?.post_title || product?.name || '',
    category: product?.category || product?.['tax:product_cat'] || '',
    type: product?.type || product?.['tax:product_type'] || product?.['tax:type'] || '',
    price: product?.price || product?.regular_price || '',
    regular_price: product?.regular_price || product?.price || '',
    sale_price: product?.sale_price || '',
    cost_price: product?.cost_price || '',
    sku: product?.sku || '',
    stock: product?.stock || product?.stock_quantity || '',
    stock_status: product?.stock_status || 'instock',
    backorders: product?.backorders || 'no',
    tax_status: product?.tax_status || 'taxable',
    stock_quantity: product?.stock_quantity || product?.stock || '',
    sold_individually: product?.sold_individually || 'no',
    weight: product?.weight || '',
    description: product?.description || '',
    short_description: product?.short_description || product?.post_excerpt || '',
    post_excerpt: product?.post_excerpt || product?.short_description || '',
    brand: product?.brand || product?.['tax:product_brand'] || '',
    country: product?.country || product?.['tax:Country'] || '',
    region: product?.region || '',
    varietal: product?.varietal || product?.['tax:wine_varietal'] || '',
    alcohol: product?.alcohol || '',
    size: product?.size ? product.size.toString().replace(/[^0-9.]/g, '') : 
          product?.['attribute:pa_product-volume'] ? product['attribute:pa_product-volume'].toString().replace(/[^0-9.]/g, '') : '',
    unit: 'ml',
    isHot: product?.isHot === true || product?.isHot === 'true',
    isLimitedEdition: product?.isLimitedEdition === true || product?.isLimitedEdition === 'true',
    isRecommended: product?.isRecommended === true || product?.isRecommended === 'true',
    isSpecial: product?.isSpecial === true || product?.isSpecial === 'true',
    isTrending: product?.isTrending === true || product?.isTrending === 'true',
    post_status: product?.post_status || 'publish',
    comment_status: product?.comment_status || 'open',
    'tax:product_cat': product?.['tax:product_cat'] || product?.category || '',
    'tax:product_brand': product?.['tax:product_brand'] || product?.brand || '',
    'tax:product_type': product?.['tax:product_type'] || product?.type || '',
    'tax:Country': product?.['tax:Country'] || product?.country || '',
    'tax:wine_varietal': product?.['tax:wine_varietal'] || product?.varietal || '',
    'tax:product_tag': product?.['tax:product_tag'] || '',
    'attribute:pa_color': product?.['attribute:pa_color'] || '',
    'attribute:pa_product-volume': product?.['attribute:pa_product-volume'] || 
                                 (product?.size ? `${product.size.toString().replace(/[^0-9.]/g, '')}ML` : ''),
    purchase_note: product?.purchase_note || '',
    image: null,
    imagePreview: product?.image || product?.image_url || product?.images || null
  });
  
  // For tag selection UI
  const [availableTags, setAvailableTags] = useState([]);
  const [selectedTags, setSelectedTags] = useState([]);
  const [tagSearchQuery, setTagSearchQuery] = useState('');
  const [tagTaxonomyMap, setTagTaxonomyMap] = useState({}); // Store which taxonomy each tag belongs to
  
  // Process tags when component mounts or product changes
  useEffect(() => {
    if (product?.['tax:product_tag']) {
      // If tag string exists, split by " | " (standard format) or by commas (alternative format)
      const tagSeparator = product['tax:product_tag'].includes(' | ') ? ' | ' : ',';
      
      // Create array to hold clean tag names (without taxonomy info)
      const cleanTags = [];
      
      // Process each tag to remove any taxonomy information
      product['tax:product_tag'].split(tagSeparator).forEach(tagItem => {
        // Check if tag has taxonomy info using regex
        const taxonomyMatch = tagItem.match(/(.+?)\[taxonomy:(.+?)\]/);
        
        if (taxonomyMatch) {
          // Extract just the tag name without the taxonomy info
          const [, tagName] = taxonomyMatch;
          cleanTags.push(tagName.trim());
        } else {
          // Tag doesn't have taxonomy info, just add it as is
          cleanTags.push(tagItem.trim());
        }
      });
      
      setSelectedTags(cleanTags);
    } else {
      setSelectedTags([]);
    }
  }, [product]);

  // Load available tags from taxonomies and build taxonomy map
  useEffect(() => {
    // Collect all possible tags from taxonomy collections with their taxonomy type
    const tagSourceMap = {};
    
    // Add categories with their taxonomy type
    categories.forEach(category => {
      const upperCategory = category.toUpperCase();
      tagSourceMap[upperCategory] = 'category';
    });
    
    // Add brands with their taxonomy type
    brands.forEach(brand => {
      const upperBrand = brand.toUpperCase();
      tagSourceMap[upperBrand] = 'brand';
    });
    
    // Add types with their taxonomy type
    types.forEach(type => {
      const upperType = type.toUpperCase();
      tagSourceMap[upperType] = 'type';
    });
    
    // Add countries with their taxonomy type
    countries.forEach(country => {
      const upperCountry = country.toUpperCase();
      tagSourceMap[upperCountry] = 'country';
    });
    
    // Add varietals with their taxonomy type
    varietals.filter(Boolean).forEach(varietal => {
      const upperVarietal = varietal.toUpperCase();
      tagSourceMap[upperVarietal] = 'varietal';
    });
    
    // Set the taxonomy map
    setTagTaxonomyMap(tagSourceMap);
    
    // Get unique tags for the dropdown list
    const allTags = Object.keys(tagSourceMap).sort();
    setAvailableTags(allTags);
  }, [categories, brands, types, countries, varietals]);
  
  // Filtered available tags based on search query
  const filteredAvailableTags = tagSearchQuery 
    ? availableTags.filter(tag => 
        tag.toLowerCase().includes(tagSearchQuery.toLowerCase()))
    : availableTags;
  
  // Handle tag selection changes
  const handleTagChange = (e) => {
    const value = e.target.value;
    const isChecked = e.target.checked;
    
    // Update selected tags
    let newSelectedTags;
    if (isChecked) {
      // Add tag if not already selected
      newSelectedTags = [...selectedTags, value];
    } else {
      // Remove tag
      newSelectedTags = selectedTags.filter(tag => tag !== value);
    }
    
    setSelectedTags(newSelectedTags);
    
    // Update formData with specially formatted tags that include taxonomy information
    // Format: TAG1[taxonomy:category]|TAG2[taxonomy:brand]|TAG3[taxonomy:type]
    const tagString = newSelectedTags.map(tag => {
      const taxonomy = tagTaxonomyMap[tag] || 'tag';
      return `${tag}[taxonomy:${taxonomy}]`;
    }).join(' | ');
    
    setFormData(prev => ({
      ...prev,
      'tax:product_tag': tagString
    }));
  };

  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState(null);
  const [isTestingConnection, setIsTestingConnection] = useState(false);
  const [excelFields, setExcelFields] = useState([]);
  const [loading, setLoading] = useState(true);
  const fileInputRef = useRef(null);

  // State to track duplicate SKU
  const [duplicateSKUProduct, setDuplicateSKUProduct] = useState(null);

  // Check for duplicate SKU when SKU field changes or when product changes
  useEffect(() => {
    // Skip empty SKUs and the current product's SKU (when editing)
    if (!formData.sku || (isEditing && product && formData.sku === product.sku)) {
      setDuplicateSKUProduct(null);
      return;
    }
    
    // Look for products with the same SKU
    const existingProduct = products.find(p => 
      p.sku === formData.sku && 
      (!isEditing || (isEditing && product && p.id !== product.id))
    );
    
    if (existingProduct) {
      setDuplicateSKUProduct(existingProduct);
      // Show toast notification about duplicate SKU
      toast.error(`SKU ${formData.sku} is already used by product "${existingProduct.name}"`, {
        duration: 4000,
      });
    } else {
      setDuplicateSKUProduct(null);
    }
  }, [formData.sku, isEditing, product, products]);

  // Test MinIO connectivity on mount and load product metadata
  useEffect(() => {
    const initialize = async () => {
      setIsTestingConnection(true);
      setLoading(true);
      
      try {
        // Test MinIO connection
        const isConnected = await testMinIOConnection();
        if (!isConnected) {
          console.warn('MinIO S3 connection test failed - might be CORS or configuration issue');
        } else {
          console.log('MinIO S3 connection test successful');
        }
        
        // Get Excel structure to determine available fields
        const structure = await getProductFieldStructure();
        console.log('Excel field structure:', structure);
        
        // Handle case where structure or fields is undefined
        if (!structure || !structure.fields) {
          console.error('Excel field structure is invalid:', structure);
          throw new Error('Failed to get Excel field structure');
        }
        
        // Filter out fields that shouldn't be shown in the form
        const formFields = structure.fields.filter(field => !HIDDEN_FIELDS.includes(field));
        setExcelFields(formFields);
        
        // Update formData with additional fields from Excel
        const newFormData = { ...formData };
        formFields.forEach(field => {
          if (!newFormData.hasOwnProperty(field)) {
            if (FIELD_TYPES[field] === 'boolean') {
              newFormData[field] = false;
            } else {
              newFormData[field] = '';
            }
          }
        });
        setFormData(newFormData);
        
      } catch (err) {
        console.error('Error during initialization:', err);
        setError(`Initialization error: ${err.message}`);
      } finally {
        setIsTestingConnection(false);
        setLoading(false);
      }
    };
    
    initialize();
  }, []);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Special handling for stock fields - ensure integer values only
    if (name === 'stock' || name === 'stock_quantity') {
      const intValue = value ? Math.floor(parseFloat(value)) : '';
      setFormData(prev => ({
        ...prev,
        [name]: intValue
      }));
      
      // Sync related stock field
      if (name === 'stock') {
        setFormData(prev => ({ ...prev, stock_quantity: intValue }));
      } else if (name === 'stock_quantity') {
        setFormData(prev => ({ ...prev, stock: intValue }));
      }
      return;
    }
    
    // Special handling for SKU field - ensure numbers only
    if (name === 'sku') {
      // Only allow numbers in the SKU field
      const numericValue = value.replace(/[^0-9]/g, '');
      setFormData(prev => ({
        ...prev,
        [name]: numericValue,
        // Also update ID to match SKU if needed (for Excel import consistency)
        ...(isEditing && { id: numericValue, ID: numericValue })
      }));
      return;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' 
        ? checked 
        : (type === 'number' ? (value ? parseFloat(value) : '') : value)
    }));
    
    // Sync related fields for consistent data
    if (name === 'name') {
      setFormData(prev => ({ ...prev, post_title: value }));
    } else if (name === 'post_title') {
      setFormData(prev => ({ ...prev, name: value }));
    } else if (name === 'category') {
      setFormData(prev => ({ ...prev, 'tax:product_cat': value }));
    } else if (name === 'tax:product_cat') {
      setFormData(prev => ({ ...prev, category: value }));
    } else if (name === 'brand') {
      setFormData(prev => ({ ...prev, 'tax:product_brand': value }));
    } else if (name === 'tax:product_brand') {
      setFormData(prev => ({ ...prev, brand: value }));
    } else if (name === 'type') {
      setFormData(prev => ({ ...prev, 'tax:product_type': value, 'tax:type': value }));
    } else if (name === 'tax:product_type') {
      setFormData(prev => ({ ...prev, type: value, 'tax:type': value }));
    } else if (name === 'tax:type') {
      setFormData(prev => ({ ...prev, type: value, 'tax:product_type': value }));
    } else if (name === 'price') {
      setFormData(prev => ({ ...prev, regular_price: value }));
    } else if (name === 'regular_price') {
      setFormData(prev => ({ ...prev, price: value }));
    } else if (name === 'short_description') {
      setFormData(prev => ({ ...prev, post_excerpt: value }));
    } else if (name === 'post_excerpt') {
      setFormData(prev => ({ ...prev, short_description: value }));
    } else if (name === 'stock_status' && value === 'outofstock') {
      // Set stock and stock_quantity to 0 when status is out of stock
      setFormData(prev => ({ 
        ...prev, 
        stock: 0,
        stock_quantity: 0
      }));
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    // Check if file is an image
    if (!file.type.match('image.*')) {
      setError('Please select an image file (jpg, png, etc.)');
      return;
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size exceeds 10MB. Please select a smaller image.');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setFormData(prev => ({
        ...prev,
        image: file,
        imagePreview: e.target.result
      }));
    };
    reader.readAsDataURL(file);
    setError(null);
  };

  const testMinIOUpload = async () => {
      if (!formData.image) {
      toast.error('Please select an image file first', {
        duration: 3000,
      });
        return;
      }
      
    setIsUploading(true);
    try {
      toast('Testing MinIO upload... Please wait', {
        duration: 5000,
      });
      
      // Confirmation dialog for manual testing
      const confirmMessage = 
        'IMPORTANT: Before uploading, make sure your server is configured with MinIO settings:\n\n' +
        '1. MinIO access key and secret key\n' +
        '2. Bucket is created and accessible\n' +
        '3. CORS is properly configured\n\n' +
        'Continue with test upload?';
      
      if (window.confirm(confirmMessage)) {
        // Create a custom filename based on product name + SKU to ensure uniqueness and manageability
        // This will help with 1000+ stores having consistently named images
        let customFileName;
        
        // Format the product name for the filename - more professional format
        const cleanName = formData.name 
          ? formData.name
              .toLowerCase()
              .replace(/[']/g, '')        // Remove apostrophes
              .replace(/[^a-z0-9\s-]/g, '-') // Replace special chars with single dash
              .replace(/\s+/g, '-')       // Replace spaces with dashes
              .replace(/-+/g, '-')        // Replace multiple dashes with single dash
              .trim()                     // Remove whitespace from ends
              .replace(/^-|-$/g, '')      // Remove dashes from start/end
          : 'test-product';
        
        // Use SKU as a unique identifier
        const sku = formData.sku || `test-${Date.now().toString()}`;
        
        // Create a clean, professional filename format
        const originalExtension = formData.image.name.split('.').pop().toLowerCase();
        customFileName = `${cleanName}-${sku}.${originalExtension}`;
        
        console.log(`Using professional filename for upload: ${customFileName}`);
        
        // Create a new file object with the custom name
        const renamedFile = new File(
          [formData.image], 
          customFileName, 
          { type: formData.image.type }
        );
        
        // Upload the renamed file
        const imageUrl = await uploadToMinIO(renamedFile);
        
        console.log('Image uploaded to MinIO S3:', imageUrl);
        
        toast.success(`Upload successful!\n${imageUrl}`, {
          duration: 5000,
        });
        
        // Update form data with the uploaded image URL
        setFormData({
          ...formData,
          imagePreview: imageUrl
        });
      }
    } catch (error) {
      console.error('Upload test failed:', error);
      toast.error(`Upload test failed: ${error.message}`, {
        duration: 5000,
      });
    } finally {
      setIsUploading(false);
    }
  };

  const validateForm = () => {
    // Basic validation
    if (!formData.name || !formData.post_title) {
      setError('Product name is required');
      return { valid: false, message: 'Product name is required' };
    }
    
    if (!formData.price || !formData.regular_price) {
      setError('Product price is required');
      return { valid: false, message: 'Product price is required' };
    }
    
    if (!formData.category && !formData['tax:product_cat']) {
      setError('Product category is required');
      return { valid: false, message: 'Product category is required' };
    }
    
    // SKU validation (only required when editing)
    if (isEditing && !formData.sku) {
      setError('SKU is required when editing a product');
      return { valid: false, message: 'SKU is required when editing a product' };
    }
    
    // SKU format validation - ensure it only contains numbers
    if (formData.sku && !/^\d+$/.test(formData.sku)) {
      setError('SKU must contain only numbers');
      return { valid: false, message: 'SKU must contain only numbers' };
    }
    
    // Check for duplicate SKU
    if (duplicateSKUProduct) {
      setError(`SKU ${formData.sku} is already used by product "${duplicateSKUProduct.name}"`);
      return { 
        valid: false, 
        message: `SKU ${formData.sku} is already used by product "${duplicateSKUProduct.name}"`
      };
    }
    
    // Only require stock quantity if not out of stock
    if (formData.stock_status !== 'outofstock' && !formData.stock && !formData.stock_quantity) {
      setError('Stock quantity is required for in-stock products');
      return { valid: false, message: 'Stock quantity is required for in-stock products' };
    }
    
    if (!formData.size) {
      setError('Product size is required');
      return { valid: false, message: 'Product size is required' };
    }
    
    // Validate that size is a number
    if (formData.size && !/^\d*\.?\d*$/.test(formData.size.toString().replace(/ml|ML/g, ''))) {
      setError('Product size must be a numeric value');
      return { valid: false, message: 'Product size must be a numeric value' };
    }
    
    // All validations passed
    return { valid: true };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate the form
    const validationResult = validateForm();
    if (!validationResult.valid) {
      setError(validationResult.message);
      return;
    }
    
      setIsUploading(true);
      setError(null);

    try {
      // Create a copy of the form data to prepare for submission
      const productData = { ...formData };
      
      // When editing and SKU has changed, ensure ID fields are updated to match
      if (isEditing && product && product.sku !== productData.sku) {
        productData.id = productData.sku;
        productData.ID = productData.sku;
        console.log('Updated ID fields to match new SKU:', productData.sku);
      }
      
      // Upload image if provided
      if (formData.image) {
        console.log('Uploading product image to MinIO S3...');
        
        // Create a custom filename based on product name + SKU to ensure uniqueness and manageability
        // This will help with 1000+ stores having consistently named images
        let customFileName;
        
        // Format the product name for the filename - more professional format
        const cleanName = formData.name
          .toLowerCase()
          .replace(/[']/g, '')        // Remove apostrophes
          .replace(/[^a-z0-9\s-]/g, '-') // Replace special chars with single dash
          .replace(/\s+/g, '-')       // Replace spaces with dashes
          .replace(/-+/g, '-')        // Replace multiple dashes with single dash
          .trim()                     // Remove whitespace from ends
          .replace(/^-|-$/g, '');     // Remove dashes from start/end
        
        // Use SKU as a unique identifier
        const sku = formData.sku || Date.now().toString();
        
        // Create a clean, professional filename format
        const originalExtension = formData.image.name.split('.').pop().toLowerCase();
        customFileName = `${cleanName}-${sku}.${originalExtension}`;
        
        console.log(`Using professional filename for upload: ${customFileName}`);
        
        // Create a new file object with the custom name
        const renamedFile = new File(
          [formData.image], 
          customFileName, 
          { type: formData.image.type }
        );
        
        // Upload the renamed file
        const imageUrl = await uploadToMinIO(renamedFile);
        
        productData.image = imageUrl;
        productData.image_url = imageUrl; // Add for compatibility
        productData.images = imageUrl; // Add for compatibility
      } else if (formData.imagePreview) {
        // Keep existing image URL if no new image is uploaded
        productData.image = formData.imagePreview;
        productData.image_url = formData.imagePreview;
        productData.images = formData.imagePreview;
      }
      
      // Clean up formData by removing non-API fields
      delete productData.imagePreview;
      delete productData.isEditing;
      
      // Set the fixed size field with unit
      if (productData.size && productData.unit) {
        productData['attribute:pa_product-volume'] = `${productData.size}${productData.unit.toUpperCase()}`;
      }
      
      // Use the appropriate API call (add or update)
      let response;
      if (isEditing && product) {
        // For editing, pass the ID separately as the first parameter
        console.log('Updating product:', productData);
        response = await updateProduct(product.id, productData);
        
        // Handle boolean response from updateProduct function
        if (response === true) {
          response = { success: true, product: productData };
        } else if (!response || response.success === false) {
          throw new Error(response?.message || 'Failed to update product');
        }
      } else {
        // For adding, don't pass an ID (it will be generated)
        console.log('Adding new product:', productData);
        response = await addProductToDatabase(productData);
      }
      
      console.log('API response:', response);
      
      // Handle success
      if (response && response.success) {
          // Show success message
        toast.success(isEditing ? 'Product updated successfully!' : 'Product added successfully!', {
          duration: 3000,
        });
        
        // Refresh products in context
        refreshProducts();
        
        // Notify parent component
          if (onProductAdded) {
          onProductAdded(response.product);
          }
          
        // Close form
            if (onClose) {
              onClose();
            }
      } else {
        throw new Error(response?.message || 'Unknown error occurred');
      }
    } catch (err) {
      console.error('Error saving product:', err);
      setError(`Failed to save product: ${err.message}`);
      toast.error(`Error: ${err.message}`, {
        duration: 5000,
      });
    } finally {
      setIsUploading(false);
    }
  };
  
  // Get input type for a field
  const getInputType = (field) => {
    return FIELD_TYPES[field] || 'text';
  };
  
  // Render a select field with options
  const renderSelectField = (field, options) => {
    return (
      <div key={field}>
        <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
          {field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).replace(/:/g, ' - ')}
        </label>
        <select
          id={field}
          name={field}
          value={formData[field] || ''}
          onChange={handleInputChange}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
        >
          <option value="">Select an option</option>
          {options.map(option => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    );
  };
  
  // Render a boolean field as a checkbox
  const renderBooleanField = (field) => {
    // Change label for isSpecial to 'Rare Find'
    let displayName = field.replace(/^is/, '').replace(/([A-Z])/g, ' $1').trim();
    if (field === 'isSpecial') displayName = 'Rare Find';
    
    return (
      <div key={field} className="flex items-center">
        <input
          type="checkbox"
          id={field}
          name={field}
          checked={!!formData[field]}
          onChange={handleInputChange}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor={field} className="ml-2 block text-sm text-gray-700">
          {displayName}
        </label>
      </div>
    );
  };
  
  // Render a dynamic form field
  const renderField = (field) => {
    // Skip fields that are handled specially
    if (field === 'image' || field === 'imagePreview') {
      return null;
    }
    
    // Handle select fields
    if (FIELD_TYPES[field] === 'select' && SELECT_OPTIONS[field]) {
      return renderSelectField(field, SELECT_OPTIONS[field]);
    }
    
    // Handle boolean fields
    if (FIELD_TYPES[field] === 'boolean') {
      return renderBooleanField(field);
    }
    
    // Handle textarea fields
    if (FIELD_TYPES[field] === 'textarea') {
      return (
        <div key={field} className="col-span-2">
          <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
            {field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).replace(/:/g, ' - ')}
          </label>
          <textarea
            id={field}
            name={field}
            value={formData[field] || ''}
            onChange={handleInputChange}
            rows={field === 'description' ? '4' : '2'}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          ></textarea>
        </div>
      );
    }
    
    // Handle SKU field specially
    if (field === 'sku') {
      return (
        <div key={field}>
          <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
            SKU {isEditing && <span className="text-red-500">*</span>}
          </label>
          <input
            type="text"
            id={field}
            name={field}
            value={formData[field] || ''}
            onChange={handleInputChange}
            required={isEditing}
            placeholder={!isEditing ? "Auto-generated for new products" : ""}
            className={`w-full p-2 border rounded-md focus:ring-blue-500 focus:border-blue-500 ${
              duplicateSKUProduct ? 'border-red-500 bg-red-50' : 'border-gray-300'
            }`}
            pattern="\d*"
            inputMode="numeric"
          />
          {!isEditing ? (
            <p className="mt-1 text-xs text-gray-500">
              Leave blank to auto-generate. SKU will be created when product is saved. Numbers only.
            </p>
          ) : (
            <p className="mt-1 text-xs text-gray-500">
              SKU must contain only numbers.
            </p>
          )}
          
          {duplicateSKUProduct && (
            <p className="mt-1 text-xs text-red-500">
              This SKU is already used by "{duplicateSKUProduct.name}"
            </p>
          )}
        </div>
      );
    }
    
    // Handle special fields with predefined options
    if (field === 'category' || field === 'tax:product_cat') {
      return (
        <div key={field}>
          <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
            Category
          </label>
          <select
            id={field}
            name={field}
            value={formData[field] || ''}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Category</option>
            {categories.map(category => (
              <option key={category} value={category}>{category}</option>
            ))}
          </select>
        </div>
      );
    }
    
    if (field === 'brand' || field === 'tax:product_brand') {
      return (
        <div key={field}>
          <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
            Brand
          </label>
          <select
            id={field}
            name={field}
            value={formData[field] || ''}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Brand</option>
            {brands.map(brand => (
              <option key={brand} value={brand}>{brand}</option>
            ))}
          </select>
        </div>
      );
    }
    
    if (field === 'type' || field === 'tax:product_type' || field === 'tax:type') {
      return (
        <div key={field}>
          <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
            Type
          </label>
          <select
            id={field}
            name={field}
            value={formData[field] || ''}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Type</option>
            {types.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>
        </div>
      );
    }
    
    if (field === 'country' || field === 'tax:Country') {
      return (
        <div key={field}>
          <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
            Country
          </label>
          <select
            id={field}
            name={field}
            value={formData[field] || ''}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Country</option>
            {countries.map(country => (
              <option key={country} value={country}>{country}</option>
            ))}
          </select>
        </div>
      );
    }
    
    if (field === 'varietal' || field === 'tax:wine_varietal') {
      return (
        <div key={field}>
          <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
            Varietal
          </label>
          <select
            id={field}
            name={field}
            value={formData[field] || ''}
            onChange={handleInputChange}
            className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">Select Varietal</option>
            {varietals.map(varietal => (
              <option key={varietal} value={varietal}>{varietal}</option>
            ))}
          </select>
        </div>
      );
    }
    
    // Default to regular input
    const type = getInputType(field);
    const isRequired = ['name', 'post_title', 'price', 'regular_price', 'size'].includes(field) || 
      (['stock', 'stock_quantity'].includes(field) && formData.stock_status !== 'outofstock');
    
    // Set step value based on field type
    let stepValue;
    if (['stock', 'stock_quantity'].includes(field)) {
      stepValue = "1"; // Integer step for stock fields
    } else if (type === 'number') {
      stepValue = "0.01"; // Default decimal step for other number fields
    } else {
      stepValue = undefined;
    }
    
    return (
      <div key={field} className={field === 'name' || field === 'post_title' ? 'md:col-span-2' : ''}>
        <label htmlFor={field} className="block text-sm font-medium text-gray-700 mb-1">
          {field.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()).replace(/:/g, ' - ')}
          {isRequired && <span className="text-red-500"> *</span>}
        </label>
        <input
          type={type}
          id={field}
          name={field}
          value={formData[field] || ''}
          onChange={handleInputChange}
          required={isRequired}
          step={stepValue}
          min={type === 'number' ? '0' : undefined}
          disabled={field === 'stock' && formData.stock_status === 'outofstock'}
          className={`w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500 ${
            field === 'stock' && formData.stock_status === 'outofstock' ? 'bg-gray-100' : ''
          }`}
        />
      </div>
    );
  };

  return (
    <div className="admin-page fixed inset-0 z-[99999] overflow-y-auto bg-black bg-opacity-50 flex items-center justify-center p-4 ">
      <div className="relative bg-white px-6 pb-5 rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900 font-serif uppercase">
            {isEditing ? 'Edit Product' : 'Add New Product'}
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-400 hover:text-[#c0a483] focus:outline-none"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-8">
            
            {/* Error message */}
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                <div className="flex items-center">
                  <div className="flex-shrink-0 text-red-500">
                    <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div className="ml-3">
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                </div>
              </div>
            )}
            
            {/* Form sections */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Image Upload Section */}
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Product Image {!isEditing && <span className="text-red-500">*</span>}
                </label>
                <div className="flex flex-col space-y-4">
                  <div 
                    onClick={() => fileInputRef.current.click()}
                    className={`border-2 border-dashed rounded-lg p-4 flex flex-col items-center justify-center w-full h-40 cursor-pointer ${
                      formData.imagePreview ? 'border-green-300 bg-green-50' : 'border-gray-300 hover:border-gray-400'
                    }`}
                  >
                    {formData.imagePreview ? (
                      <img 
                        src={formData.imagePreview} 
                        alt="Product image preview" 
                        className="max-h-48 object-contain mx-auto"
                      />
                    ) : (
                      <>
                        <ArrowUpTrayIcon className="h-8 w-8 text-gray-400" />
                        <span className="mt-2 text-sm text-gray-500">
                          {isEditing ? 'Upload new image (optional)' : 'Upload image'}
                        </span>
                      </>
                    )}
                    <input 
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      accept="image/*"
                      className="hidden"
                    />
                  </div>
                  <div className="flex space-x-2">
                    <button
                      type="button"
                      onClick={testMinIOUpload}
                      disabled={isUploading || !formData.image}
                      className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded hover:bg-blue-100 disabled:opacity-50"
                    >
                      {isUploading ? 'Testing upload...' : 'Test MinIO S3 Upload'}
                    </button>
                  </div>
                </div>
              </div>
              
              {/* Basic Information */}
              <div className="col-span-2">
                <h3 className="text-lg font-medium mb-4">Basic Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Core product fields */}
                  {renderField('name')}
                  {renderField('sku')}
                  {renderField('regular_price')}
                  {renderField('sale_price')}
                  {renderField('stock')}
                  {renderField('stock_status')}
                  {renderField('category')}
                  {renderField('type')}
                </div>
              </div>
            </div>
            
            {/* Product Details */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-medium mb-4">Product Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Product details fields */}
                {renderField('brand')}
                {renderField('country')}
                {renderField('region')}
                {renderField('varietal')}
                {renderField('alcohol')}
                
                {/* Size and Unit */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label htmlFor="size" className="block text-sm font-medium text-gray-700 mb-1">
                      Size <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      id="size"
                      name="size"
                      value={formData.size || ''}
                      onChange={(e) => {
                        // Get the numeric value
                        const newValue = e.target.value;
                        setFormData(prev => ({
                          ...prev,
                          size: newValue,
                          'attribute:pa_product-volume': newValue ? `${newValue}ML` : ''
                        }));
                      }}
                      required
                      min="0"
                      step="1" 
                      onKeyDown={(e) => {
                        // Prevent decimal point input
                        if (e.key === '.' || e.key === ',') {
                          e.preventDefault();
                        }
                      }}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter size in ml"
                    />
                  </div>
                  <div>
                    <label htmlFor="unit" className="block text-sm font-medium text-gray-700 mb-1">
                      Unit
                    </label>
                    <select
                      id="unit"
                      name="unit"
                      value={formData.unit || 'ml'}
                      onChange={handleInputChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      disabled
                    >
                      <option value="ml">ml</option>
                      <option value="L">L</option>
                      <option value="oz">oz</option>
                      <option value="cl">cl</option>
                    </select>
                    <p className="text-xs text-gray-500 mt-1">ML will be added automatically</p>
                  </div>
                </div>
                
                {/* Other fields */}
                {renderField('cost_price')}
                {renderField('backorders')}
                {renderField('sold_individually')}
                {renderField('tax_status')}
              </div>
            </div>
            
            {/* Product Flags */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-medium mb-4">Product Flags</h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {renderBooleanField('isHot')}
                {renderBooleanField('isLimitedEdition')}
                {renderBooleanField('isRecommended')}
                {renderBooleanField('isSpecial')}
                {renderBooleanField('isTrending')}
              </div>
            </div>
            
            {/* Description */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-medium mb-4">Descriptions</h3>
              <div className="grid grid-cols-1 gap-4">
                {renderField('short_description')}
                {renderField('description')}
                {renderField('purchase_note')}
              </div>
            </div>
            
            {/* Product Tags */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-medium mb-4">Product Tags</h3>
              <div className="grid grid-cols-1 gap-4">
                <div className="col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Tags
                  </label>
                  <p className="text-xs text-gray-500 mb-2">
                    Tags help customers find your products. Select multiple tags for this product.
                  </p>
                  
                  {/* Tag selection dropdown with search */}
                  <div className="relative">
                    <div className="border border-gray-300 rounded-md p-2 bg-white">
                      {/* Selected tags display */}
                      <div className="flex flex-wrap gap-2 mb-2">
                        {selectedTags.map(tag => (
                          <span 
                            key={tag} 
                            className="bg-[#c0a483] text-white px-2 py-1 rounded-md text-sm flex items-center"
                          >
                            {tag}
                            <button 
                              type="button" 
                              className="ml-1 text-white hover:text-gray-200"
                              onClick={() => handleTagChange({ target: { value: tag, checked: false } })}
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                      
                      {/* Search input */}
                      <div className="mb-2">
                        <input
                          type="text"
                          placeholder="Search tags..."
                          value={tagSearchQuery}
                          onChange={(e) => setTagSearchQuery(e.target.value)}
                          className="w-full p-2 text-sm border border-gray-300 rounded-md focus:ring-[#c0a483] focus:border-[#c0a483]"
                        />
                      </div>
                      
                      {/* Available tags */}
                      <div className="max-h-40 overflow-y-auto border-t pt-2">
                        {filteredAvailableTags.map(tag => (
                          <div key={tag} className="flex items-center mb-1">
                            <input
                              type="checkbox"
                              id={`tag-${tag}`}
                              value={tag}
                              checked={selectedTags.includes(tag)}
                              onChange={handleTagChange}
                              className="h-4 w-4 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                            />
                            <label htmlFor={`tag-${tag}`} className="ml-2 block text-sm text-gray-700">
                              {tag}
                            </label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Current tag string preview */}
                  <div className="mt-2">
                    <label className="block text-xs font-medium text-gray-500 mb-1">
                      Tag format for Excel:
                    </label>
                    <div className="text-xs bg-gray-50 p-2 rounded border border-gray-200 text-gray-600 break-all">
                      {formData['tax:product_tag'] || 'No tags selected'}
                    </div>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Advanced Settings */}
            <div className="border-t pt-4">
              <h3 className="text-lg font-medium mb-4">Advanced Settings</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {renderField('post_status')}
                {renderField('comment_status')}
              </div>
            </div>
            
            {/* Submit button */}
            <div className="flex justify-end space-x-4">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isUploading}
                className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none disabled:bg-gray-400"
              >
                {isUploading ? 'Saving...' : (isEditing ? 'Update Product' : 'Add Product')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default NewProductForm; 