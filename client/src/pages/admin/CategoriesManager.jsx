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

const CategoriesManager = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [currentCategory, setCurrentCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    image: null,
    imageUrl: '',
    link: '/shop',
    order: 0,
    isImageDeleted: false
  });
  
  const fileInputRef = useRef(null);
  
  const [formValidation, setFormValidation] = useState({
    imageError: false
  });
  
  // Fetch categories on component mount
  useEffect(() => {
    fetchCategories();
  }, []);
  
  const fetchCategories = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/popular-categories');
      
      if (!response.ok) {
        throw new Error('Failed to fetch categories');
      }
      
      const data = await response.json();
      // Sort by order
      const sortedData = [...data].sort((a, b) => a.order - b.order);
      setCategories(sortedData);
    } catch (error) {
      console.error('Error fetching categories:', error);
      setError('Failed to load categories. Please try again.');
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };
  
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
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
  
  const handleAddCategory = () => {
    setIsAdding(true);
    setIsEditing(false);
    setCurrentCategory(null);
    setFormData({
      name: '',
      image: null,
      imageUrl: '',
      link: '/shop',
      order: categories.length
    });
  };
  
  const handleEditCategory = (category) => {
    setIsEditing(true);
    setIsAdding(false);
    setCurrentCategory(category);
    setFormData({
      name: category.name,
      imageUrl: category.image,
      link: category.link || '/shop',
      image: null,
      order: category.order,
      isImageDeleted: false
    });
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    setIsAdding(false);
    setCurrentCategory(null);
    setFormData({
      name: '',
      image: null,
      imageUrl: '',
      link: '/shop',
      order: 0,
      isImageDeleted: false
    });
  };
  
  const validateForm = () => {
    let isValid = true;
    const errors = {
      imageError: false
    };

    // Check if image is missing
    if ((isAdding && !formData.image) || (isEditing && !formData.imageUrl && !formData.image)) {
      errors.imageError = true;
      isValid = false;
      toast.error('Image is required');
    } else {
      errors.imageError = false;
    }

    setFormValidation(errors);
    return isValid;
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    
    // Use the validation function and return if not valid
    if (!validateForm()) {
      return;
    }
    
    try {
      setLoading(true);
      
      const apiFormData = new FormData();
      apiFormData.append('name', formData.name);
      apiFormData.append('link', formData.link);
      apiFormData.append('order', formData.order);
      
      if (formData.image) {
        apiFormData.append('image', formData.image);
      }
      
      // Add flag to indicate if image was deleted during edit
      if (isEditing && formData.isImageDeleted) {
        apiFormData.append('isImageDeleted', 'true');
      }
      
      let response;
      
      if (isAdding) {
        // Create new category
        response = await fetch('/api/popular-categories', {
          method: 'POST',
          body: apiFormData
        });
      } else if (isEditing && currentCategory) {
        // Update existing category
        response = await fetch(`/api/popular-categories/${currentCategory._id}`, {
          method: 'PUT',
          body: apiFormData
        });
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save category');
      }
      
      // Success!
      toast.success(isAdding ? 'Category added successfully' : 'Category updated successfully');
      fetchCategories();
      handleCancelEdit();
    } catch (error) {
      console.error('Error saving category:', error);
      toast.error(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) {
      return;
    }
    
    try {
      setLoading(true);
      
      // Get the category to access its image URL before deletion
      const categoryToDelete = categories.find(cat => cat._id === id);
      const imageUrl = categoryToDelete?.image;
      
      const response = await fetch(`/api/popular-categories/${id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ imageUrl }) // Pass the image URL to the backend for deletion
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete category');
      }
      
      // Success!
      toast.success('Category deleted successfully');
      fetchCategories();
    } catch (error) {
      console.error('Error deleting category:', error);
      toast.error(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  const handleMoveUp = async (category, index) => {
    if (index === 0) return; // Already at the top
    
    try {
      const newOrder = categories[index - 1].order;
      const prevOrder = category.order;
      
      // Update orders
      const orders = [
        { id: category._id, order: newOrder },
        { id: categories[index - 1]._id, order: prevOrder }
      ];
      
      const response = await fetch('/api/popular-categories/reorder', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orders })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to reorder categories');
      }
      
      // Update UI immediately
      const updatedCategories = [...categories];
      [updatedCategories[index], updatedCategories[index - 1]] = [updatedCategories[index - 1], updatedCategories[index]];
      setCategories(updatedCategories);
      
      toast.success('Category moved up');
    } catch (error) {
      console.error('Error reordering categories:', error);
      toast.error(error.message || 'An error occurred');
    }
  };
  
  const handleMoveDown = async (category, index) => {
    if (index === categories.length - 1) return; // Already at the bottom
    
    try {
      const newOrder = categories[index + 1].order;
      const prevOrder = category.order;
      
      // Update orders
      const orders = [
        { id: category._id, order: newOrder },
        { id: categories[index + 1]._id, order: prevOrder }
      ];
      
      const response = await fetch('/api/popular-categories/reorder', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orders })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to reorder categories');
      }
      
      // Update UI immediately
      const updatedCategories = [...categories];
      [updatedCategories[index], updatedCategories[index + 1]] = [updatedCategories[index + 1], updatedCategories[index]];
      setCategories(updatedCategories);
      
      toast.success('Category moved down');
    } catch (error) {
      console.error('Error reordering categories:', error);
      toast.error(error.message || 'An error occurred');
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
        <h1 className="text-2xl font-bold text-gray-800 font-serif">Popular Categories Manager</h1>
        <button
          onClick={handleAddCategory}
          className="bg-[#b12a2a] hover:bg-[#c0a483] text-white font-bold py-2 px-4 rounded flex items-center"
          disabled={isAdding || isEditing}
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add New Category
        </button>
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
                {isAdding ? 'Add New Category' : 'Edit Category'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Category Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                      placeholder="e.g., Beer, Wine, Cognac"
                      required
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="link" className="block text-sm font-medium text-gray-700 mb-1">
                      Link (Optional)
                    </label>
                    <input
                      type="text"
                      id="link"
                      name="link"
                      value={formData.link}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                      placeholder="/shop"
                    />
                    <p className="text-xs text-gray-500 mt-1">Default: /shop</p>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Category Image <span className="text-red-500">*</span>
                  </label>
                  <div className={`border ${formValidation.imageError ? 'border-red-500' : 'border-gray-300'} rounded-md p-4`}>
                    {formData.imageUrl ? (
                      <div className="relative mb-2">
                        <img 
                          src={formData.imageUrl} 
                          alt="Category preview image" 
                          className="w-full h-48 object-contain rounded-md"
                        />
                        <button
                          type="button"
                          className="absolute top-2 right-2 bg-white rounded-full p-1 shadow-md hover:bg-gray-100"
                          onClick={() => {
                            // Allow removing image from UI in both add and edit modes
                            setFormData({
                              ...formData, 
                              image: null, 
                              imageUrl: '',
                              isImageDeleted: isEditing ? true : false
                            });
                          }}
                        >
                          <XMarkIcon className="h-4 w-4 text-gray-500" />
                        </button>
                      </div>
                    ) : (
                      <div className={`w-full h-48 ${formValidation.imageError ? 'bg-red-50' : 'bg-gray-100'} flex flex-col items-center justify-center rounded-md mb-2`}>
                        <p className={`${formValidation.imageError ? 'text-red-500' : 'text-gray-500'} text-sm`}>
                          {formValidation.imageError ? 'Image is required' : 'No image selected'}
                        </p>
                        {formValidation.imageError && (
                          <p className="text-red-500 text-xs mt-1">Please upload an image</p>
                        )}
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
                  </div>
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
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className="animate-spin mr-2">⟳</span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <CheckIcon className="h-5 w-5 mr-2" />
                        {isAdding ? 'Add Category' : 'Save Changes'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              Categories List
            </h2>
            
            {categories.length === 0 ? (
              <div className="bg-gray-50 rounded-md p-8 text-center">
                <p className="text-gray-500">No categories found. Add your first category!</p>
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
                        Name
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Image
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Link
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {categories.map((category, index) => (
                      <tr key={category._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-sm text-gray-500 mr-2">{index + 1}</span>
                            <div className="flex flex-col space-y-1">
                              <button 
                                onClick={() => handleMoveUp(category, index)}
                                disabled={index === 0}
                                className={`p-1 rounded ${index === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-200'}`}
                              >
                                <ArrowUpIcon className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleMoveDown(category, index)}
                                disabled={index === categories.length - 1}
                                className={`p-1 rounded ${index === categories.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-200'}`}
                              >
                                <ArrowDownIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{category.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <img 
                            src={category.image} 
                            alt={`Image of ${category.name} category`} 
                            className="h-16 w-16 object-cover rounded-md border border-gray-200"
                          />
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm text-gray-500">{category.link || '/shop'}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditCategory(category)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100"
                              disabled={isAdding || isEditing}
                            >
                              <PencilIcon className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleDeleteCategory(category._id)}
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

export default CategoriesManager; 