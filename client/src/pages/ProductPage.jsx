import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { HeartIcon, MinusIcon, PlusIcon } from '@heroicons/react/24/outline';
import { HeartIcon as HeartIconSolid } from '@heroicons/react/24/solid';
import { useCart } from '../context/CartContext';
import { useProducts } from '../context/ProductContext';
import { useWishlist } from '../context/WishlistContext';
import ProductCard from '../components/product/ProductCard';
import OptimizedImage from '../components/common/OptimizedImage';
import { toast } from 'react-toastify';
import SEOHead from '../components/common/SEOHead';
import { generateProductSchema, generateSEOTitle, generateSEODescription, generateProductKeywords } from '../utils/seoHelpers';
import { InlineBrandLogo } from '../components/common/BrandLogo';
import { useAdminAuth } from '../contexts/AdminAuthContext';
import { useSalesRepAuth } from '../contexts/SalesRepAuthContext';

const ProductPage = () => {
  const { id: productSlug } = useParams();
  const [product, setProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [productImageSettings, setProductImageSettings] = useState({
    width: null,
    height: null,
    aspectRatio: null,
    description: null
  });

  const { addToCart } = useCart();
  const { products } = useProducts();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const navigate = useNavigate();
  
  // Auth contexts to check if admin or sales rep is logged in
  const { isAuthenticated: isAdminAuthenticated } = useAdminAuth();
  const { isAuthenticated: isSalesRepAuthenticated } = useSalesRepAuth();
  
  // Check if any admin or sales rep is logged in
  const isStaffLoggedIn = isAdminAuthenticated || isSalesRepAuthenticated;

  // Fetch product image settings from admin panel
  useEffect(() => {
    const fetchProductImageSettings = async () => {
      try {
        const response = await fetch('/api/customizations/product_image_settings');
        if (response.ok) {
          const data = await response.json();
          if (data && data.content && data.content.imageSizeRequirements) {
            setProductImageSettings(data.content.imageSizeRequirements);
          } else if (data && data.imageSizeRequirements) {
            setProductImageSettings(data.imageSizeRequirements);
          }
        }
      } catch (error) {
        console.error('Error fetching product image settings:', error);
      }
    };

    fetchProductImageSettings();
  }, []);

  useEffect(() => {
    const fetchProductDetails = async () => {
      try {
        setLoading(true);
        // Find the product with matching ID or slug
        const foundProduct = products.find(p => {
          const productId = p.id?.toString() || p.ID?.toString();
          return productId === productSlug || 
                 (p.slug && p.slug === productSlug) || 
                 p.name?.toLowerCase().replace(/\s+/g, '-') === productSlug;
        });
        
        if (foundProduct) {
          setProduct(foundProduct);
          setLoading(false);
          
          // Process tags from tax:product_tag field 
          if (foundProduct['tax:product_tag']) {
            // Parse tags with taxonomy information
            // Format: TAG1[taxonomy:category]|TAG2[taxonomy:brand]|TAG3[taxonomy:type]
            const separator = foundProduct['tax:product_tag'].includes(' | ') ? ' | ' : ',';
            
            // Create a tags array and a tagsInfo object to store taxonomy info
            foundProduct.tags = [];
            foundProduct.tagsInfo = {};
            
            // Split by separator and process each tag
            foundProduct['tax:product_tag'].split(separator).forEach(tagItem => {
              // Check if tag has taxonomy info
              const taxonomyMatch = tagItem.match(/(.+?)\[taxonomy:(.+?)\]/);
              
              if (taxonomyMatch) {
                // Extract tag name and taxonomy type
                const [, tagName, taxonomyType] = taxonomyMatch;
                // Store clean tag name (without taxonomy info)
                const cleanTagName = tagName.trim();
                foundProduct.tags.push(cleanTagName);
                // Store taxonomy type for this tag
                foundProduct.tagsInfo[cleanTagName] = taxonomyType.trim();
              } else {
                // Handle old format tags without taxonomy info
                const tagName = tagItem.trim();
                foundProduct.tags.push(tagName);
                
                // Try to determine the taxonomy type from product fields
                if (foundProduct.category && tagName.toUpperCase() === foundProduct.category.toUpperCase()) {
                  foundProduct.tagsInfo[tagName] = 'category';
                } else if (foundProduct.brand && tagName.toUpperCase() === foundProduct.brand.toUpperCase()) {
                  foundProduct.tagsInfo[tagName] = 'brand';
                } else if (foundProduct.type && tagName.toUpperCase() === foundProduct.type.toUpperCase()) {
                  foundProduct.tagsInfo[tagName] = 'type';
                } else if (foundProduct.country && tagName.toUpperCase() === foundProduct.country.toUpperCase()) {
                  foundProduct.tagsInfo[tagName] = 'country';
                } else if (foundProduct.varietal && tagName.toUpperCase() === foundProduct.varietal.toUpperCase()) {
                  foundProduct.tagsInfo[tagName] = 'varietal';
                } else {
                  foundProduct.tagsInfo[tagName] = 'tag';
                }
              }
            });
          } else {
            // Don't set default tags - allow empty tags array
            foundProduct.tags = [];
            foundProduct.tagsInfo = {};
          }
          
          // Set related products
          const category = foundProduct.category || foundProduct['tax:product_cat'];
          let relatedItems = products
            .filter(p => {
              const productId = p.id?.toString() || p.ID?.toString();
              return (p.category === category || p['tax:product_cat'] === category) && 
                    productId !== productSlug;
            })
            .slice(0, 4);
          setRelatedProducts(relatedItems);
          
          // Set page title
          document.title = `${foundProduct.name || foundProduct.post_title} | Liquor Online`;
        } else {
          setError('Product not found');
          setNotFound(true);
          setLoading(false);
          document.title = 'Product Not Found | Liquor Online';
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        setError('Error loading product data');
        setLoading(false);
      }
    };
    
    if (products.length > 0) {
      fetchProductDetails();
    }
  }, [productSlug, products]);

  const incrementQuantity = () => {
    if (product && quantity < product.stock) {
      setQuantity(prev => prev + 1);
    } else if (product) {
      // Show alert when trying to add more than available stock
      toast.warning(`Sorry, only ${product.stock} units available in stock.`);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity(prev => prev - 1);
    }
  };

  const toggleFavorite = () => {
    if (product) {
      if (isInWishlist(product.id)) {
        removeFromWishlist(product.id);
      } else {
        addToWishlist(product);
      }
    }
  };

  const handleAddToCart = () => {
    if (product) {
      // Check if product is in stock before adding to cart
      if (product.stock <= 0) {
        // Alert the user that the product is out of stock
        alert('Sorry, this product is currently out of stock.');
        return;
      }
      
      addToCart(product, quantity);
    }
  };

  const handleBuyNow = () => {
    if (product) {
      // Check if product is in stock before proceeding to checkout
      if (product.stock <= 0) {
        // Alert the user that the product is out of stock
        alert('Sorry, this product is currently out of stock.');
        return;
      }
      
      addToCart(product, quantity);
      navigate('/checkout');
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="animate-spin h-12 w-12 border-4 border-primary border-t-transparent rounded-full mx-auto"></div>
        <p className="mt-4 text-gray-600">Loading product details...</p>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <div className="text-6xl mb-6">🔍</div>
        <h2 className="text-3xl font-bold mb-4">Product Not Found</h2>
        <p className="text-gray-600 mb-8">The product you are looking for does not exist or has been removed.</p>
        <Link to="/shop" className="bg-[#c0a483] text-white py-2 px-6 hover:bg-black">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white">
      <SEOHead
        title={generateSEOTitle(product.name, product.category, product.brand)}
        description={generateSEODescription(product)}
        keywords={generateProductKeywords(product)}
        url={`https://demo.liquoronline.ca/product/${product.id}`}
        image={product.image}
        type="product"
        structuredData={generateProductSchema(product)}
      />
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumbs */}
        {/* <div className="mb-6">
          <div className="flex items-center text-gray-500 text-sm">
            <Link to="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">›</span>
            <Link to={`/shop?category=${product.category}`} className="hover:text-primary capitalize">
              {product.category}
            </Link>
            <span className="mx-2">›</span>
            <span className="text-dark font-medium uppercase">{product.name}</span>
          </div>
        </div> */}
        {/* Product Image */}

        {/* Product Details */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 md:gap-10 mb-12">
          <div className='md:col-span-3 p-4 md:p-10'>
            <div className="flex justify-center items-center bg-white p-2 md:p-4 relative border border-gray-200 hover:cursor-crosshair">
              {/* Watermark background */}
              <div className="absolute inset-0 z-0 flex flex-col justify-center overflow-hidden opacity-10 w-full h-full">
                {[...Array(5)].map((_, row) => (
                  <div key={row} className="flex whitespace-nowrap w-full justify-between gap-10">
                    {[...Array(2)].map((_, col) => (
                      <span
                        key={`${row}-${col}`}
                        className="text-transparent whitespace-nowrap py-8"
                        style={{
                          fontSize: '50px',
                          WebkitTextStroke: '1px #868686',
                          textStroke: '1px #868686',
                          letterSpacing: '0.05em',
                          fontFamily: "'Open Sans', sans-serif",
                          fontWeight: 400
                        }}
                      >
                        LIQUOR ONLINE
                      </span>
                    ))}
                  </div>
                ))}
              </div>
              <OptimizedImage
                src={product.image}
                alt={`Image of ${product.name}`}
                className="min-h-[250px] md:min-h-[450px] object-contain relative z-10"
                effect="blur"
                style={{
                  maxWidth: productImageSettings.width ? `${productImageSettings.width}px` : undefined,
                  maxHeight: productImageSettings.height ? `${productImageSettings.height}px` : undefined,
                }}
              />
            </div>
          </div>

          {/* Product Information */}
          <div className="md:col-span-2 px-4 md:px-6 lg:px-8">
            <div className="mb-4 md:mb-6 pt-4 md:pt-20">
              <div className="flex items-center text-[#868686] text-xs md:text-sm">
                <Link to="/" className="hover:text-[#c0a483]">Home</Link>
                <span className="mx-2">›</span>
                <Link to={`/shop?category=${product.category}`} className="hover:text-[#c0a483] capitalize">
                  {product.category}
                </Link>
                <span className="mx-2">›</span>
                <span className="text-dark font-medium uppercase">{product.name}</span>
              </div>
            </div>
            <h1 className="text-xl md:text-2xl lg:text-3xl font-bold text-dark mb-3 md:mb-4 uppercase">
              {product.name}
            </h1>

            <div className="text-xl font-bold text-[#c0a483] mb-4 md:mb-6">
              ${product.price.toFixed(2)}
            </div>
            <hr />

            <div className="my-4 md:my-6">
              <p className="text-[#868686] leading-relaxed text-sm md:text-base">
                {product.description || "Experience the delightful blend of aromas and flavors in this premium liquor. Perfect for celebrations or quiet evenings at home. Enjoy responsibly."}
              </p>
            </div>

            <div className="mt-4">
              <p className="text-sm font-semibold mb-2">
                {product.stock > 0 ? (
                  <span className="flex items-center">
                    {/* <span className="inline-block w-2.5 h-2.5 rounded-full bg-green-600 mr-2"></span> */}
                    <span className="text-[#868686]">{product.stock} in stock</span>
                  </span>
                ) : (
                  <span className="flex items-center">
                    <span className="inline-block w-2.5 h-2.5 rounded-full bg-red-600 mr-2"></span>
                    <span className="text-red-600">Out of Stock</span>
                  </span>
                )}
              </p>
            </div>

            <div className="flex flex-wrap items-center mb-4 md:mb-6 gap-2 md:gap-4">
              <div className="flex border border-gray-300">
                <button
                  onClick={decrementQuantity}
                  className={`w-8 md:w-10 h-8 md:h-10 flex items-center justify-center border-r border-gray-300 text-gray-600 ${
                    product.stock > 0 && !isStaffLoggedIn ? 'hover:bg-gray-100' : 'opacity-50 cursor-not-allowed'
                  }`}
                  disabled={product.stock <= 0 || isStaffLoggedIn}
                >
                  <MinusIcon className="h-3 w-3 md:h-4 md:w-4" />
                </button>
                <input
                  type="text"
                  value={quantity}
                  readOnly
                  className={`w-10 md:w-12 h-8 md:h-10 text-center focus:outline-none ${product.stock <= 0 || isStaffLoggedIn ? 'bg-gray-100' : ''}`}
                />
                <button
                  onClick={incrementQuantity}
                  className={`w-8 md:w-10 h-8 md:h-10 flex items-center justify-center border-l border-gray-300 text-gray-600 ${
                    product.stock > 0 && !isStaffLoggedIn ? 'hover:bg-gray-100' : 'opacity-50 cursor-not-allowed'
                  }`}
                  disabled={product.stock <= 0 || isStaffLoggedIn}
                >
                  <PlusIcon className="h-3 w-3 md:h-4 md:w-4" />
                </button>
              </div>

              <button
                onClick={handleAddToCart}
                className={`py-2 px-3 md:px-8 flex-1 ${
                  product.stock > 0 && !isStaffLoggedIn
                    ? 'bg-[#404040] hover:bg-[#c0a483]' 
                    : 'bg-gray-400 cursor-not-allowed'
                } text-white uppercase font-semibold transition-colors text-xs md:text-sm`}
                disabled={product.stock <= 0 || isStaffLoggedIn}
                title={isStaffLoggedIn ? 'Purchase disabled for staff members' : ''}
              >
                {product.stock > 0 ? (isStaffLoggedIn ? 'Staff Mode' : 'Add to Cart') : 'Out of Stock'}
              </button>

              <button
                onClick={toggleFavorite}
                className="w-8 h-8 md:w-10 md:h-10 flex items-center justify-center border border-gray-300 hover:border-[#c0a483] hover:text-[#c0a483] transition-colors"
              >
                {product && isInWishlist(product.id) ? (
                  <HeartIconSolid className="h-4 w-4 md:h-5 md:w-5 text-[#c0a483]" />
                ) : (
                  <HeartIcon className="h-4 w-4 md:h-5 md:w-5" />
                )}
              </button>
            </div>

            <button
              onClick={handleBuyNow}
              className={`w-full py-3 ${
                product.stock > 0 && !isStaffLoggedIn
                  ? 'bg-[#c0a483] hover:bg-[#a38b6c]' 
                  : 'bg-gray-400 cursor-not-allowed'
              } text-white uppercase font-semibold mb-6`}
              disabled={product.stock <= 0 || isStaffLoggedIn}
              title={isStaffLoggedIn ? 'Purchase disabled for staff members' : ''}
            >
              {product.stock > 0 ? (isStaffLoggedIn ? 'Staff Mode' : 'Buy Now') : 'Out of Stock'}
            </button>

            <div className="border-t border-gray-200 pt-4 md:pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 md:gap-x-8 gap-y-2 md:gap-y-4 text-sm md:text-base">
                <div className='flex gap-2'>
                  <h3 className="font-semibold text-[#868686]">Category:</h3>
                  <Link to={`/shop?category=${product.category}`} className="uppercase text-dark hover:text-[#c0a483]">
                    {product.category}
                  </Link>
                </div>
                <div className='flex gap-2'>
                  <h3 className="font-semibold text-[#868686]">Country:</h3>
                  <Link to={`/shop?country=${product.country}`} className="uppercase text-dark hover:text-[#c0a483]">
                    {product.country}
                  </Link>
                </div>
                <div className='flex gap-2'>
                  <h3 className="font-semibold text-[#868686]">Type:</h3>
                  <Link to={`/shop?type=${product.type}`} className="uppercase text-dark hover:text-[#c0a483]">
                    {product.type}
                  </Link>
                </div>
                {(product["attribute:pa_color"] || product.color) && (
                  <div className='flex gap-2'>
                    <h3 className="font-semibold text-[#868686]">Color:</h3>
                    <Link to={`/shop?color=${product["attribute:pa_color"] || product.color}`} className="uppercase text-dark hover:text-[#c0a483]">
                      {product["attribute:pa_color"] || product.color}
                    </Link>
                  </div>
                )}
                {console.log("product", product)}
                    
                <div className='flex gap-2 items-center'>
                  <h3 className="font-semibold text-[#868686]">Brand:</h3>
                  <Link to={`/shop?brand=${product.brand}`} className="text-dark hover:text-[#c0a483] flex items-center">
                    <InlineBrandLogo 
                      brandName={product.brand}
                      logoSize="sm"
                      showName={true}
                      className="uppercase"
                    />
                  </Link>
                </div>
                <div className='flex gap-2'>
                  <h3 className="font-semibold text-[#868686]">Product Volume:</h3>
                  <p className="text-dark">{product.size || '750 ML'}</p>
                </div>
                <div className='flex gap-2'>
                  <h3 className="font-semibold text-[#868686]">SKU:</h3>
                  <p className="uppercase text-dark">{product.sku}</p>
                </div>
                <div className='flex gap-2'>
                  <h3 className="font-semibold text-[#868686]">Product Count:</h3>
                  <p className="text-dark">{product.stock}</p>
                </div>
                
                <div className='flex gap-2 col-span-2'>
                  <h3 className="font-semibold text-[#868686]">Tags:</h3>
                  <p className="text-dark flex flex-wrap gap-1">
                    {product.tags && product.tags.length > 0 ? (
                      product.tags.map((tag, index) => {
                        // Get the taxonomy type from the tagsInfo object
                        const taxonomyType = product.tagsInfo?.[tag] || 'tag';
                        
                        return (
                          <Link 
                            key={tag} 
                            to={`/shop?${taxonomyType}=${encodeURIComponent(tag)}`}
                            className="hover:text-[#c0a483]"
                          >
                            {tag}
                            {index < product.tags.length - 1 ? ', ' : ''}
                          </Link>
                        );
                      })
                    ) : (
                      <span className="text-gray-500 italic">No tags to display</span>
                    )}
                  </p>
                </div>
              </div>

              {product.isSpecial && (
                <div className="mt-4">
                  <p className="text-[#c0a483] font-semibold">SPECIAL ITEM</p>
                </div>
              )}
            </div>

            <div className="mt-4 md:mt-6">
              <div className="flex items-center gap-2 md:gap-3 flex-wrap">
                <span className="font-semibold text-[#868686] text-sm md:text-base">Share:</span>
                {/* Facebook */}
                <a 
                  href={`https://www.facebook.com/sharer.php?u=${encodeURIComponent(window.location.href)}&i=${encodeURIComponent(product.image)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share on Facebook"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v3.385z"/>
                  </svg>
                </a>
                
                {/* Twitter/X */}
                <a 
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(`Check out ${product.name}`)}&url=${encodeURIComponent(window.location.href)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share on Twitter"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/>
                  </svg>
                </a>
                
                {/* Instagram */}
                <a
                  href={`https://www.instagram.com/?url=${encodeURIComponent(window.location.href)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share on Instagram"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>

                {/* Threads */}
                <a
                  href={`https://threads.net/intent/post?text=${encodeURIComponent(`Check out ${product.name}: ${window.location.href}`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share on Threads"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M17.7 16.8a4.29 4.29 0 0 1-3.46 1.76c-2.75 0-4.99-2.2-4.99-4.99a4.81 4.81 0 0 1 1.43-3.45C12 8.45 14.44 8.2 16.3 9.47c1.24.85 2.01 2.13 2.15 3.59.15 1.52-.39 2.9-1.47 3.89l-.22.22c-.05.05-.06.09-.03.14.1.16.21.32.33.47.05.06.1.07.16.03a5.06 5.06 0 0 0 1.75-3.33c.23-2.67-1.59-5.13-4.2-5.73a6.25 6.25 0 0 0-7.52 5.13 6.29 6.29 0 0 0 5.72 7.27l-.56-.56a.85.85 0 0 0-.32-.2.86.86 0 0 0-.99.18c-.24.24-.26.62-.06.89.03.04.08.08.08.13l.63.64c.33.33.7.62 1.11.84 1.01.56 2.09.8 3.23.72 1.81-.12 3.39-.94 4.43-2.42 1.21-1.73 1.41-3.6.69-5.56a6.07 6.07 0 0 0-3.56-3.73 6.21 6.21 0 0 0-7.63 2.2c-.8 1.32-1.04 2.77-.73 4.3.34 1.69 1.31 3 2.8 3.9a5.13 5.13 0 0 0 4.32.39c1.33-.48 2.32-1.4 2.94-2.68.14-.29.24-.59.3-.89.08-.46-.06-.88-.39-1.21-.35-.35-.77-.51-1.27-.42-.47.08-.85.33-1.15.71-.11.13-.18.28-.28.43-.03.05-.07.06-.12.04-.44-.22-.81-.52-1.12-.92a2.63 2.63 0 0 1 0-3.23 2.59 2.59 0 0 1 3.6-.26c.55.46.87 1.06.96 1.77.1.82-.09 1.53-.54 2.16z"/>
                  </svg>
                </a>
                
                {/* Pinterest */}
                <a 
                  href={`https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&media=${encodeURIComponent(product.image)}&description=${encodeURIComponent(product.name)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share on Pinterest"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 0c-6.627 0-12 5.372-12 12 0 5.084 3.163 9.426 7.627 11.174-.105-.949-.2-2.405.042-3.441.218-.937 1.407-5.965 1.407-5.965s-.359-.719-.359-1.782c0-1.668.967-2.914 2.171-2.914 1.023 0 1.518.769 1.518 1.69 0 1.029-.655 2.568-.994 3.995-.283 1.194.599 2.169 1.777 2.169 2.133 0 3.772-2.249 3.772-5.495 0-2.873-2.064-4.882-5.012-4.882-3.414 0-5.418 2.561-5.418 5.207 0 1.031.397 2.138.893 2.738.098.119.112.224.083.345l-.333 1.36c-.053.22-.174.267-.402.161-1.499-.698-2.436-2.889-2.436-4.649 0-3.785 2.75-7.262 7.929-7.262 4.163 0 7.398 2.967 7.398 6.931 0 4.136-2.607 7.464-6.227 7.464-1.216 0-2.359-.631-2.75-1.378l-.748 2.853c-.271 1.043-1.002 2.35-1.492 3.146 1.124.347 2.317.535 3.554.535 6.627 0 12-5.373 12-12 0-6.628-5.373-12-12-12z" fillRule="evenodd" clipRule="evenodd"/>
                  </svg>
                </a>
                
                {/* LinkedIn */}
                <a 
                  href={`https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(window.location.href)}&title=${encodeURIComponent(product.name)}&summary=${encodeURIComponent(product.description || 'Check out this product')}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share on LinkedIn"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M4.98 3.5c0 1.381-1.11 2.5-2.48 2.5s-2.48-1.119-2.48-2.5c0-1.38 1.11-2.5 2.48-2.5s2.48 1.12 2.48 2.5zm.02 4.5h-5v16h5v-16zm7.982 0h-4.968v16h4.969v-8.399c0-4.67 6.029-5.052 6.029 0v8.399h4.988v-10.131c0-7.88-8.922-7.593-11.018-3.714v-2.155z"/>
                  </svg>
                </a>
                
                {/* WhatsApp */}
                <a 
                  href={`https://api.whatsapp.com/send?text=${encodeURIComponent(`Check out ${product.name}: ${window.location.href}`)}`}
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share on WhatsApp"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                  </svg>
                </a>

                {/* Email */}
                <a 
                  href={`mailto:?subject=${encodeURIComponent(`Check out this product: ${product.name}`)}&body=${encodeURIComponent(`I thought you might be interested in this: ${window.location.href}`)}`}
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Share via Email"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12.713l-11.985-9.713h23.97l-11.985 9.713zm0 2.574l-12-9.725v15.438h24v-15.438l-12 9.725z"/>
                  </svg>
                </a>
                
                {/* Copy Link */}
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href);
                    toast.success('Link copied to clipboard!');
                  }}
                  className="text-[#868686] hover:text-[#c0a483] transition-colors"
                  aria-label="Copy Link"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="border-t border-gray-200 pt-8 md:pt-16">
            <h2 className="text-xl md:text-3xl font-bold text-center mb-6 md:mb-12 relative">
              Related Products
              <div className="absolute left-1/2 transform -translate-x-1/2 bottom-[-10px] w-16 md:w-24 h-0.5 bg-[#c0a483]"></div>
            </h2>
            <div className="relative">
              {relatedProducts.length > 4 && (
                <button
                  onClick={() => {
                    const container = document.getElementById('related-products-container');
                    container.scrollBy({
                      left: -300,
                      behavior: 'smooth'
                    });
                  }}
                  className="absolute left-[-20px] top-1/2 transform -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#c0a483] border border-[#c0a483] shadow-md z-10 flex items-center justify-center hover:bg-[#c0a483] hover:text-white transition-all md:block hidden"
                >
                  <span className="sr-only">Previous</span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5L8.25 12l7.5-7.5" />
                  </svg>
                </button>
              )}

              <div 
                id="related-products-container" 
                className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-6 overflow-x-auto md:overflow-visible"
              >
                {relatedProducts.map((relatedProduct) => (
                  <div key={relatedProduct.id}>
                    <Link to={`/product/${relatedProduct.id}`} className="block">
                      <div className="bg-white border border-gray-200 p-2 md:p-4 relative group">
                        {/* Watermark background remains unchanged */}
                        {relatedProduct.isHot && (
                          <div className="absolute top-4 right-4 z-50 bg-[#c0a483] text-white text-xs px-3 py-1 z-20">
                            Hot
                          </div>
                        )}

                        <OptimizedImage
                          src={relatedProduct.image}
                          alt={`Image of ${relatedProduct.name}`}
                          className="w-full h-[180px] md:h-[300px] object-contain relative z-10"
                          effect="blur"
                          style={{
                            maxWidth: productImageSettings.width ? `${productImageSettings.width}px` : undefined,
                            maxHeight: productImageSettings.height ? `${productImageSettings.height}px` : undefined,
                          }}
                        />
                      </div>
                      <div className="text-center mt-2 md:mt-4">
                        <h3 className="text-xs md:text-sm uppercase font-bold tracking-wider mb-1 md:mb-2 line-clamp-2">{relatedProduct.name}</h3>
                        <p className="text-[#c0a483] font-bold text-sm md:text-base">${relatedProduct.price.toFixed(2)}</p>
                      </div>
                    </Link>
                  </div>
                ))}
              </div>

              {relatedProducts.length > 4 && (
                <button
                  onClick={() => {
                    const container = document.getElementById('related-products-container');
                    container.scrollBy({
                      left: 300,
                      behavior: 'smooth'
                    });
                  }}
                  className="absolute right-[-20px] top-1/2 transform -translate-y-1/2 w-10 h-10 rounded-full bg-white text-[#c0a483] border border-[#c0a483] shadow-md z-10 flex items-center justify-center hover:bg-[#c0a483] hover:text-white transition-all md:block hidden"
                >
                  <span className="sr-only">Next</span>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPage;
