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
  ExclamationCircleIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import Loader from '../../components/common/Loader';

const ClientTestimonialsManager = () => {
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [currentTestimonial, setCurrentTestimonial] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    quote: '',
    image: null,
    imageUrl: '',
    rating: 5,
    order: 0
  });
  
  const fileInputRef = useRef(null);
  
  // Fetch testimonials on component mount
  useEffect(() => {
    fetchTestimonials();
  }, []);
  
  const fetchTestimonials = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/client-testimonials');
      
      if (!response.ok) {
        throw new Error('Failed to fetch testimonials');
      }
      
      const data = await response.json();
      // Sort by order
      const sortedData = [...data].sort((a, b) => a.order - b.order);
      setTestimonials(sortedData);
    } catch (error) {
      console.error('Error fetching testimonials:', error);
      setError('Failed to load testimonials. Please try again.');
      toast.error('Failed to load testimonials');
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
  
  const handleAddTestimonial = () => {
    setIsAdding(true);
    setIsEditing(false);
    setCurrentTestimonial(null);
    setFormData({
      name: '',
      quote: '',
      image: null,
      imageUrl: '',
      rating: 5,
      order: testimonials.length
    });
  };
  
  const handleEditTestimonial = (testimonial) => {
    setIsEditing(true);
    setIsAdding(false);
    setCurrentTestimonial(testimonial);
    setFormData({
      name: testimonial.name,
      quote: testimonial.quote,
      imageUrl: testimonial.image,
      image: null,
      rating: testimonial.rating || 5,
      order: testimonial.order
    });
  };
  
  const handleCancelEdit = () => {
    setIsEditing(false);
    setIsAdding(false);
    setCurrentTestimonial(null);
    setFormData({
      name: '',
      quote: '',
      image: null,
      imageUrl: '',
      rating: 5,
      order: 0
    });
  };
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate form data
    if (!formData.name.trim()) {
      toast.error('Name is required');
      return;
    }
    
    if (!formData.quote.trim()) {
      toast.error('Quote is required');
      return;
    }
    
    if (isAdding && !formData.image) {
      toast.error('Image is required');
      return;
    }
    
    try {
      setLoading(true);
      
      const apiFormData = new FormData();
      apiFormData.append('name', formData.name);
      apiFormData.append('quote', formData.quote);
      apiFormData.append('rating', formData.rating);
      apiFormData.append('order', formData.order);
      
      if (formData.image) {
        apiFormData.append('image', formData.image);
      }
      
      let response;
      
      if (isAdding) {
        // Create new testimonial
        response = await fetch('/api/client-testimonials', {
          method: 'POST',
          body: apiFormData
        });
      } else if (isEditing && currentTestimonial) {
        // Update existing testimonial
        response = await fetch(`/api/client-testimonials/${currentTestimonial._id}`, {
          method: 'PUT',
          body: apiFormData
        });
      }
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to save testimonial');
      }
      
      // Success!
      toast.success(isAdding ? 'Testimonial added successfully' : 'Testimonial updated successfully');
      fetchTestimonials();
      handleCancelEdit();
    } catch (error) {
      console.error('Error saving testimonial:', error);
      toast.error(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  const handleDeleteTestimonial = async (id) => {
    if (!window.confirm('Are you sure you want to delete this testimonial?')) {
      return;
    }
    
    try {
      setLoading(true);
      
      const response = await fetch(`/api/client-testimonials/${id}`, {
        method: 'DELETE'
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete testimonial');
      }
      
      // Success!
      toast.success('Testimonial deleted successfully');
      fetchTestimonials();
    } catch (error) {
      console.error('Error deleting testimonial:', error);
      toast.error(error.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };
  
  const handleMoveUp = async (testimonial, index) => {
    if (index === 0) return; // Already at the top
    
    try {
      const newOrder = testimonials[index - 1].order;
      const prevOrder = testimonial.order;
      
      // Update orders
      const orders = [
        { id: testimonial._id, order: newOrder },
        { id: testimonials[index - 1]._id, order: prevOrder }
      ];
      
      const response = await fetch('/api/client-testimonials/reorder', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orders })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to reorder testimonials');
      }
      
      // Update UI immediately
      const updatedTestimonials = [...testimonials];
      [updatedTestimonials[index], updatedTestimonials[index - 1]] = [updatedTestimonials[index - 1], updatedTestimonials[index]];
      setTestimonials(updatedTestimonials);
      
      toast.success('Testimonial moved up');
    } catch (error) {
      console.error('Error reordering testimonials:', error);
      toast.error(error.message || 'An error occurred');
    }
  };
  
  const handleMoveDown = async (testimonial, index) => {
    if (index === testimonials.length - 1) return; // Already at the bottom
    
    try {
      const newOrder = testimonials[index + 1].order;
      const prevOrder = testimonial.order;
      
      // Update orders
      const orders = [
        { id: testimonial._id, order: newOrder },
        { id: testimonials[index + 1]._id, order: prevOrder }
      ];
      
      const response = await fetch('/api/client-testimonials/reorder', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ orders })
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to reorder testimonials');
      }
      
      // Update UI immediately
      const updatedTestimonials = [...testimonials];
      [updatedTestimonials[index], updatedTestimonials[index + 1]] = [updatedTestimonials[index + 1], updatedTestimonials[index]];
      setTestimonials(updatedTestimonials);
      
      toast.success('Testimonial moved down');
    } catch (error) {
      console.error('Error reordering testimonials:', error);
      toast.error(error.message || 'An error occurred');
    }
  };

  const handleRatingChange = (rating) => {
    setFormData({
      ...formData,
      rating
    });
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
        <h1 className="text-2xl font-bold text-gray-800 font-serif">Client Testimonials Manager</h1>
        <button
          onClick={handleAddTestimonial}
          className="bg-[#b12a2a] hover:bg-[#c0a483] text-white font-bold py-2 px-4 rounded flex items-center"
          disabled={isAdding || isEditing}
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Add New Testimonial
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
                {isAdding ? 'Add New Testimonial' : 'Edit Testimonial'}
              </h2>
              
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
                      Name
                    </label>
                    <input
                      type="text"
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                      placeholder="e.g., John Smith"
                      required
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Rating
                    </label>
                    <div className="flex space-x-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => handleRatingChange(star)}
                          className={`p-1 focus:outline-none ${formData.rating >= star ? 'text-[#ffc107]' : 'text-gray-300'}`}
                        >
                          <StarIcon className="h-6 w-6" />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div>
                  <label htmlFor="quote" className="block text-sm font-medium text-gray-700 mb-1">
                    Testimonial Quote
                  </label>
                  <textarea
                    id="quote"
                    name="quote"
                    value={formData.quote}
                    onChange={handleChange}
                    className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                    placeholder="Enter the client testimonial here..."
                    rows={4}
                    required
                  ></textarea>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Profile Image
                  </label>
                  <div className="border border-gray-300 rounded-md p-4">
                    {formData.imageUrl ? (
                      <div className="relative mb-2">
                        <img 
                          src={formData.imageUrl} 
                          alt={`Image of ${formData.name || 'client testimonial'}`} 
                          className="w-36 h-36 object-cover rounded-full mx-auto"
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
                        {isAdding ? 'Add Testimonial' : 'Save Changes'}
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}
          
          <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <h2 className="text-lg font-bold text-gray-800 mb-4">
              Testimonials List
            </h2>
            
            {testimonials.length === 0 ? (
              <div className="bg-gray-50 rounded-md p-8 text-center">
                <p className="text-gray-500">No testimonials found. Add your first testimonial!</p>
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
                        Quote
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Rating
                      </th>
                      <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {testimonials.map((testimonial, index) => (
                      <tr key={testimonial._id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <span className="text-sm text-gray-500 mr-2">{index + 1}</span>
                            <div className="flex flex-col space-y-1">
                              <button 
                                onClick={() => handleMoveUp(testimonial, index)}
                                disabled={index === 0}
                                className={`p-1 rounded ${index === 0 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-200'}`}
                              >
                                <ArrowUpIcon className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleMoveDown(testimonial, index)}
                                disabled={index === testimonials.length - 1}
                                className={`p-1 rounded ${index === testimonials.length - 1 ? 'text-gray-300 cursor-not-allowed' : 'text-gray-600 hover:bg-gray-200'}`}
                              >
                                <ArrowDownIcon className="h-4 w-4" />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="text-sm font-medium text-gray-900">{testimonial.name}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <img 
                            src={testimonial.image} 
                            alt={`Image of ${testimonial.name}`} 
                            className="h-16 w-16 object-cover rounded-full border border-gray-200"
                          />
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-500 max-w-xs truncate">{testimonial.quote}</div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex">
                            {[...Array(testimonial.rating || 5)].map((_, i) => (
                              <StarIcon key={i} className="h-4 w-4 text-[#ffc107]" />
                            ))}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => handleEditTestimonial(testimonial)}
                              className="text-blue-600 hover:text-blue-900 p-1 rounded hover:bg-blue-100"
                              disabled={isAdding || isEditing}
                            >
                              <PencilIcon className="h-5 w-5" />
                            </button>
                            <button
                              onClick={() => handleDeleteTestimonial(testimonial._id)}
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

export default ClientTestimonialsManager; 