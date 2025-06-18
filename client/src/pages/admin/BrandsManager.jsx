import React, { useState, useEffect, useRef } from 'react';
import { toast } from 'react-hot-toast';
import { 
  PlusIcon, 
  TrashIcon, 
  PencilIcon, 
  CheckIcon, 
  XMarkIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  ArrowUpTrayIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import Loader from '../../components/common/Loader';
import axios from 'axios';
import { clearBrandCache } from '../../utils/brandLogoMatcher';

const BrandsManager = () => {
  const [carouselBrands, setCarouselBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [currentBrand, setCurrentBrand] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    image: null,
    imageUrl: '',
    order: 0,
    active: true
  });
  
  const fileInputRef = useRef(null);
  
  // Fetch carousel brands on component mount
  useEffect(() => {
    fetchCarouselBrands();
  }, []);
  
  const fetchCarouselBrands = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/carousel-brands');
      
      if (response.status === 200) {
        // Sort by order
        const sortedData = [...response.data].sort((a, b) => a.order - b.order);
        setCarouselBrands(sortedData);
      } else {
        throw new Error('Failed to fetch carousel brands');
      }
    } catch (error) {
      console.error('Error fetching carousel brands:', error);
      setError('Failed to load carousel brands. Please try again.');
      toast.error('Failed to load carousel brands');
    } finally {
      setLoading(false);
    }
  };
  
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value
    });
  };
  
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    if (!file.type.match('image.*')) {
      toast.error('Please select an image file (jpg, png, etc.)');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size should be less than 5MB');
      return;
    }
    
    // Create a preview URL
    const reader = new FileReader();
    reader.onload = () => {
      setFormData({
        ...formData,
        image: file,
        imageUrl: reader.result
      });
    };
    reader.readAsDataURL(file);
  };
  
  const triggerFileInput = () => {
    fileInputRef.current.click();
  };
  
  const handleAddBrand = () => {
    setIsAdding(true);
    setIsEditing(false);
    setCurrentBrand(null);
    setFormData({
      name: '',
      image: null,
      imageUrl: '',
      order: carouselBrands.length,
      active: true
    });
  };
  
  const handleEditBrand = (brand) => {
    setIsEditing(true);
    setIsAdding(false);
    setCurrentBrand(brand);
    setFormData({
      name: brand.name,
      imageUrl: brand.image,
      image: null,
      order: brand.order,
      active: brand.active
    });
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    setIsAdding(false);
    setCurrentBrand(null);
    setFormData({
      name: '',
      image: null,
      imageUrl: '',
      order: 0,
      active: true
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    
    if (isAdding && !formData.image) {
      toast.error('Image is required');
      return;
    }
    
    try {
      setSubmitLoading(true);
      
      const apiFormData = new FormData();
      apiFormData.append('name', formData.name);
      apiFormData.append('order', formData.order);
      apiFormData.append('active', formData.active);
      
      if (formData.image) {
        apiFormData.append('image', formData.image);
      }
      
      let response;
      
      if (isAdding) {
        // Create new carousel brand
        response = await axios.post('/api/carousel-brands', apiFormData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        if (response.status === 201) {
          toast.success('Carousel brand added successfully');
          clearBrandCache(); // Clear cache so product logos update
          await fetchCarouselBrands();
          handleCancelEdit();
        }
      } else if (isEditing && currentBrand) {
        // Update existing carousel brand
        response = await axios.put(`/api/carousel-brands/${currentBrand._id}`, apiFormData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        });
        
        if (response.status === 200) {
          toast.success('Carousel brand updated successfully');
          clearBrandCache(); // Clear cache so product logos update
          await fetchCarouselBrands();
          handleCancelEdit();
        }
      }
    } catch (error) {
      console.error('Error saving carousel brand:', error);
      
      // Display appropriate error message
      let errorMessage = 'An error occurred while saving the brand';
      
      if (error.response) {
        errorMessage = error.response.data.message || errorMessage;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setSubmitLoading(false);
    }
  };
  
  const handleDeleteBrand = async (id) => {
    if (!window.confirm('Are you sure you want to delete this carousel brand?')) {
      return;
    }
    
    try {
      setLoading(true);
      
      const response = await axios.delete(`/api/carousel-brands/${id}`);
      
      if (response.status === 200) {
        toast.success('Carousel brand deleted successfully');
        clearBrandCache(); // Clear cache so product logos update
        await fetchCarouselBrands();
      } else {
        throw new Error('Failed to delete carousel brand');
      }
    } catch (error) {
      console.error('Error deleting carousel brand:', error);
      
      // Display appropriate error message
      let errorMessage = 'An error occurred while deleting the brand';
      
      if (error.response) {
        errorMessage = error.response.data.message || errorMessage;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };
  
  const handleMoveUp = async (brand, index) => {
    if (index === 0) return; // Already at the top
    
    try {
      const newOrder = carouselBrands[index - 1].order;
      const prevOrder = brand.order;
      
      // Update orders
      const orders = [
        { id: brand._id, order: newOrder },
        { id: carouselBrands[index - 1]._id, order: prevOrder }
      ];
      
      const response = await axios.patch('/api/carousel-brands/reorder', { orders });
      
      if (response.status === 200) {
        // Update UI immediately
        const updatedBrands = [...carouselBrands];
        [updatedBrands[index], updatedBrands[index - 1]] = [updatedBrands[index - 1], updatedBrands[index]];
        setCarouselBrands(updatedBrands);
        
        toast.success('Carousel brand moved up');
      } else {
        throw new Error('Failed to reorder carousel brands');
      }
    } catch (error) {
      console.error('Error reordering carousel brands:', error);
      toast.error(error.message || 'An error occurred');
      
      // Refresh brands from server to ensure UI is consistent
      fetchCarouselBrands();
    }
  };
  
  const handleMoveDown = async (brand, index) => {
    if (index === carouselBrands.length - 1) return; // Already at the bottom
    
    try {
      const newOrder = carouselBrands[index + 1].order;
      const prevOrder = brand.order;
      
      // Update orders
      const orders = [
        { id: brand._id, order: newOrder },
        { id: carouselBrands[index + 1]._id, order: prevOrder }
      ];
      
      const response = await axios.patch('/api/carousel-brands/reorder', { orders });
      
      if (response.status === 200) {
        // Update UI immediately
        const updatedBrands = [...carouselBrands];
        [updatedBrands[index], updatedBrands[index + 1]] = [updatedBrands[index + 1], updatedBrands[index]];
        setCarouselBrands(updatedBrands);
        
        toast.success('Carousel brand moved down');
      } else {
        throw new Error('Failed to reorder carousel brands');
      }
    } catch (error) {
      console.error('Error reordering carousel brands:', error);
      toast.error(error.message || 'An error occurred');
      
      // Refresh brands from server to ensure UI is consistent
      fetchCarouselBrands();
    }
  };

  const handleToggleActive = async (brand) => {
    try {
      const response = await axios.put(`/api/carousel-brands/toggle/${brand._id}`);
      
      if (response.status === 200) {
        // Update UI
        const updatedBrand = response.data;
        const updatedBrands = carouselBrands.map(item => 
          item._id === updatedBrand._id ? updatedBrand : item
        );
        setCarouselBrands(updatedBrands);
        
        toast.success(`Carousel brand ${updatedBrand.active ? 'activated' : 'deactivated'}`);
      } else {
        throw new Error('Failed to toggle carousel brand status');
      }
    } catch (error) {
      console.error('Error toggling carousel brand status:', error);
      toast.error(error.message || 'An error occurred');
      
      // Refresh brands from server to ensure UI is consistent
      fetchCarouselBrands();
    }
  };
  
  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md my-4">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <ExclamationCircleIcon className="h-5 w-5 text-red-500" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-red-700">{error}</p>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800 font-serif">Top Brands Manager</h1>
        <button
          onClick={handleAddBrand}
          className="bg-[#b12a2a] hover:bg-[#c0a483] text-white font-bold py-2 px-4 rounded flex items-center"
          disabled={isAdding || isEditing}
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add New Brand
        </button>
      </div>
      
      <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6">
        <div className="flex">
          <div className="flex-shrink-0">
            <ExclamationCircleIcon className="h-5 w-5 text-yellow-400" />
          </div>
          <div className="ml-3">
            <p className="text-sm text-yellow-700">
              Note: These brands are for the <strong>TOP BRANDS carousel</strong> on the homepage and are separate from shop brands.
            </p>
            <p className="text-sm text-blue-700 mt-2">
              Product brands that match these top brand names (case-insensitive) will automatically display their logos throughout the site!
            </p>
          </div>
        </div>
      </div>
      
      {loading && !isAdding && !isEditing ? (
        <div className="flex justify-center my-8">
          <Loader />
        </div>
      ) : (
        <>
          {(isAdding || isEditing) && (
            <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200 mb-6">
              <h2 className="text-lg font-bold text-gray-800 mb-4">
                {isAdding ? 'Add New Brand' : 'Edit Brand'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                    placeholder="e.g., Jack Daniels"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Brand Logo
                  </label>
                  <div className="border border-gray-300 rounded-md p-4">
                    {formData.imageUrl ? (
                      <div className="relative mb-2 flex justify-center">
                        <img 
                          src={formData.imageUrl} 
                          alt="Brand logo preview image" 
                          className="max-h-40 object-contain mx-auto"
                        />
                        <button
                          type="button"
                          className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                          onClick={() => setFormData({...formData, image: null, imageUrl: isEditing ? formData.imageUrl : ''})}
                        >
                          <XMarkIcon className="h-4 w-4 text-gray-500" />
                        </button>
                      </div>
                    ) : (
                      <div className="w-full h-48 bg-gray-100 flex items-center justify-center rounded-md mb-2">
                        <p className="text-gray-500 text-sm">No image selected</p>
                      </div>
                    )}
                    
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageChange}
                      accept="image/*"
                      className="hidden"
                    />
                    <button
                      type="button"
                      onClick={triggerFileInput}
                      className="w-full flex items-center justify-center px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                    >
                      <ArrowUpTrayIcon className="h-5 w-5 mr-2" />
                      {formData.imageUrl ? 'Change Image' : 'Upload Image'}
                    </button>
                    <p className="mt-2 text-sm text-gray-500">
                      Recommended size: 250px x 92px. Maximum file size: 5MB.
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="active"
                    name="active"
                    checked={formData.active}
                    onChange={handleChange}
                    className="h-4 w-4 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                  />
                  <label htmlFor="active" className="ml-2 block text-sm text-gray-700">
                    Active (Brand will be shown in carousel)
                  </label>
                </div>
                
                <div className="flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-2 px-4 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-[#b12a2a] hover:bg-[#c0a483] text-white font-bold py-2 px-4 rounded flex items-center"
                    disabled={submitLoading}
                  >
                    {submitLoading ? (
                      <>
                        <span className="animate-spin mr-2">⟳</span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="h-5 w-5 mr-2" />
                        {isAdding ? 'Add Brand' : 'Save Changes'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              Top Brands List
            </h2>
            
            {carouselBrands.length === 0 ? (
              <div className="bg-gray-50 rounded-md p-8 text-center">
                <p className="text-gray-500">No carousel brands found. Add your first brand!</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Order
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Brand
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Logo
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {carouselBrands.map((brand, index) => (
                      <tr key={brand._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-sm text-gray-500 mr-2">{index + 1}</span>
                            <div className="flex flex-col space-y-1">
                              <button 
                                onClick={() => handleMoveUp(brand, index)}
                                disabled={index === 0}
                                className={`p-1 rounded ${index === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-200'}`}
                              >
                                <ArrowUpIcon className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleMoveDown(brand, index)}
                                disabled={index === carouselBrands.length - 1}
                                className={`p-1 rounded ${index === carouselBrands.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-200'}`}
                              >
                                <ArrowDownIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{brand.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <img 
                            src={brand.image} 
                            alt={`Image of ${brand.name} brand logo`} 
                            className="h-16 w-16 object-cover rounded-md border border-gray-200"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            onClick={() => handleToggleActive(brand)}
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              brand.active
                                ? 'bg-green-100 text-green-800'
                                : 'bg-red-100 text-red-800'
                            }`}
                          >
                            {brand.active ? 'Active' : 'Inactive'}
                          </button>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditBrand(brand)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100"
                              disabled={isAdding || isEditing}
                            >
                              <PencilIcon className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleDeleteBrand(brand._id)}
                              className="text-red-600 hover:text-red-900 p-1 rounded hover:bg-red-100"
                              disabled={isAdding || isEditing}
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default BrandsManager; 