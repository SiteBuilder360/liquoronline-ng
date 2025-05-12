import { useState, useEffect } from 'react';
import { 
  UserGroupIcon, 
  UserPlusIcon, 
  PencilSquareIcon, 
  TrashIcon, 
  CheckIcon, 
  XMarkIcon, 
  ArrowPathIcon, 
  LockClosedIcon 
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

const SalesRepManagement = () => {
  const [salesReps, setSalesReps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [currentSalesRep, setCurrentSalesRep] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    isActive: true,
  });
  const [newPassword, setNewPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  useEffect(() => {
    fetchSalesReps();
  }, []);
  
  const fetchSalesReps = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/manage-sales-rep`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setSalesReps(data.salesReps);
      } else {
        toast.error(data.message || 'Failed to fetch sales representatives');
      }
    } catch (error) {
      console.error('Error fetching sales representatives:', error);
      toast.error('An error occurred while fetching sales representatives');
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };
  
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    
    try {
      const response = await fetch(`${API_URL}/manage-sales-rep`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success('Sales representative added successfully');
        fetchSalesReps();
        setShowAddModal(false);
        setFormData({
          username: '',
          email: '',
          password: '',
          isActive: true
        });
      } else {
        // Handle validation errors
        if (data.errors) {
          setValidationErrors(data.errors);
          toast.error(data.message || 'Failed to add sales representative');
        } else {
          toast.error(data.message || 'Failed to add sales representative');
        }
      }
    } catch (error) {
      console.error('Error adding sales representative:', error);
      toast.error('An error occurred while adding sales representative');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    
    try {
      const response = await fetch(`${API_URL}/manage-sales-rep/${currentSalesRep._id}`, {
        method: 'PUT',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          isActive: formData.isActive,
          // Only include password if it's not empty
          ...(formData.password && { password: formData.password })
        })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success('Sales representative updated successfully');
        fetchSalesReps();
        setShowEditModal(false);
        setCurrentSalesRep(null);
      } else {
        // Handle validation errors
        if (data.errors) {
          setValidationErrors(data.errors);
          toast.error(data.message || 'Failed to update sales representative');
        } else {
          toast.error(data.message || 'Failed to update sales representative');
        }
      }
    } catch (error) {
      console.error('Error updating sales representative:', error);
      toast.error('An error occurred while updating sales representative');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDelete = async () => {
    try {
      setIsSubmitting(true);
      // Show toast with pending state
      const toastId = toast.loading(`Deleting ${currentSalesRep.username}...`);
      
      const response = await fetch(`${API_URL}/manage-sales-rep/${currentSalesRep._id}`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        }
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Update the toast with success message
        toast.update(toastId, { 
          render: `${currentSalesRep.username} deleted successfully`, 
          type: "success", 
          isLoading: false,
          autoClose: 3000
        });
        fetchSalesReps();
        setShowDeleteModal(false);
        setCurrentSalesRep(null);
      } else {
        // Update the toast with error message
        toast.update(toastId, { 
          render: data.errorDetail || data.message || 'Failed to delete sales representative', 
          type: "error", 
          isLoading: false,
          autoClose: 5000
        });
        
        // If not found, close the modal and refresh list
        if (data.message === 'Sales representative not found') {
          setShowDeleteModal(false);
          setCurrentSalesRep(null);
          fetchSalesReps();
        }
      }
    } catch (error) {
      console.error('Error deleting sales representative:', error);
      toast.error('An error occurred while deleting sales representative');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    
    if (!newPassword || newPassword.length < 6) {
      setValidationErrors({
        newPassword: 'Password must be at least 6 characters long'
      });
      setIsSubmitting(false);
      return;
    }
    
    try {
      const response = await fetch(`${API_URL}/manage-sales-rep/${currentSalesRep._id}/reset-password`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ newPassword })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success('Password reset successfully');
        setShowResetPasswordModal(false);
        setCurrentSalesRep(null);
        setNewPassword('');
      } else {
        // Handle validation errors
        if (data.errors && data.errors.newPassword) {
          setValidationErrors({ newPassword: data.errors.newPassword });
        } else {
          toast.error(data.message || 'Failed to reset password');
        }
      }
    } catch (error) {
      console.error('Error resetting password:', error);
      toast.error('An error occurred while resetting password');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleToggleStatus = async (id, currentStatus) => {
    try {
      // Show toast with pending state
      const toastId = toast.loading(`${currentStatus ? 'Deactivating' : 'Activating'} sales representative...`);
      
      const response = await fetch(`${API_URL}/manage-sales-rep/${id}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !currentStatus })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        // Update the toast with success message
        toast.update(toastId, { 
          render: `Sales representative ${!currentStatus ? 'activated' : 'deactivated'} successfully`, 
          type: "success", 
          isLoading: false,
          autoClose: 3000
        });
        fetchSalesReps();
      } else {
        // Update the toast with error message
        toast.update(toastId, { 
          render: data.errors?.isActive || data.message || 'Failed to update status', 
          type: "error", 
          isLoading: false,
          autoClose: 5000
        });
        
        // If there was an error but the server says the rep might not exist anymore, refresh the list
        if (data.message === 'Sales representative not found') {
          fetchSalesReps();
        }
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('An error occurred while updating status');
    }
  };
  
  const openEditModal = (salesRep) => {
    setCurrentSalesRep(salesRep);
    setFormData({
      username: salesRep.username,
      email: salesRep.email,
      password: '',
      isActive: salesRep.isActive
    });
    setShowEditModal(true);
  };
  
  const openDeleteModal = (salesRep) => {
    setCurrentSalesRep(salesRep);
    setShowDeleteModal(true);
  };
  
  const openResetPasswordModal = (salesRep) => {
    setCurrentSalesRep(salesRep);
    setNewPassword('');
    setShowResetPasswordModal(true);
  };
  
  return (
    <div className="admin-content p-4 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <UserGroupIcon className="h-6 w-6 text-[#c0a483] mr-2" />
          <h1 className="text-2xl font-serif font-semibold">Sales Representatives</h1>
        </div>
        <button 
          className="bg-black text-white px-4 py-2 rounded-md hover:bg-[#c0a483] transition-colors flex items-center font-serif"
          onClick={() => setShowAddModal(true)}
        >
          <UserPlusIcon className="h-5 w-5 mr-1" />
          Add New
        </button>
      </div>
      
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Username
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Created At
                  </th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {salesReps.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-4 text-center text-gray-500 font-serif">
                      No sales representatives found. Add one to get started.
                    </td>
                  </tr>
                ) : (
                  salesReps.map((salesRep) => (
                    <tr key={salesRep._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 font-serif">
                        {salesRep.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-serif">
                        {salesRep.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span 
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            salesRep.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {salesRep.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-serif">
                        {new Date(salesRep.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex">
                        <button
                          onClick={() => handleToggleStatus(salesRep._id, salesRep.isActive)}
                          className={`p-1 rounded-md ${
                            salesRep.isActive 
                              ? 'text-red-600 hover:bg-red-100' 
                              : 'text-green-600 hover:bg-green-100'
                          }`}
                          title={salesRep.isActive ? 'Deactivate' : 'Activate'}
                        >
                          {salesRep.isActive ? (
                            <XMarkIcon className="h-5 w-5" />
                          ) : (
                            <CheckIcon className="h-5 w-5" />
                          )}
                        </button>
                        
                        <button
                          onClick={() => openEditModal(salesRep)}
                          className="p-1 text-blue-600 hover:bg-blue-100 rounded-md"
                          title="Edit"
                        >
                          <PencilSquareIcon className="h-5 w-5" />
                        </button>
                        
                        <button
                          onClick={() => openResetPasswordModal(salesRep)}
                          className="p-1 text-yellow-600 hover:bg-yellow-100 rounded-md"
                          title="Reset Password"
                        >
                          <LockClosedIcon className="h-5 w-5" />
                        </button>
                        
                        <button
                          onClick={() => openDeleteModal(salesRep)}
                          className="p-1 text-red-600 hover:bg-red-100 rounded-md"
                          title="Delete"
                        >
                          <TrashIcon className="h-5 w-5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
      
      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden"
          >
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-medium text-gray-900 font-serif">Add Sales Representative</h3>
            </div>
            
            <form onSubmit={handleAddSubmit} className="p-6">
              <div className="mb-4">
                <label htmlFor="username" className="block text-gray-700 font-serif mb-2">Username</label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${validationErrors.username ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  required
                  minLength={3}
                />
                {validationErrors.username && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.username}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label htmlFor="email" className="block text-gray-700 font-serif mb-2">Email</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${validationErrors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  required
                />
                {validationErrors.email && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.email}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label htmlFor="password" className="block text-gray-700 font-serif mb-2">Password</label>
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${validationErrors.password ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  required
                  minLength={6}
                />
                {validationErrors.password && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.password}</p>
                )}
              </div>
              
              <div className="mb-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                  />
                  <span className="ml-2 text-gray-700 font-serif">Active</span>
                </label>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setValidationErrors({});
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-serif"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black text-white rounded-md hover:bg-[#c0a483] font-serif flex items-center"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    'Add Sales Rep'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      
      {/* Edit Modal */}
      {showEditModal && currentSalesRep && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden"
          >
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-medium text-gray-900 font-serif">Edit Sales Representative</h3>
            </div>
            
            <form onSubmit={handleEditSubmit} className="p-6">
              <div className="mb-4">
                <label htmlFor="edit-username" className="block text-gray-700 font-serif mb-2">Username</label>
                <input
                  type="text"
                  id="edit-username"
                  name="username"
                  value={formData.username}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${validationErrors.username ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  required
                  minLength={3}
                />
                {validationErrors.username && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.username}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label htmlFor="edit-email" className="block text-gray-700 font-serif mb-2">Email</label>
                <input
                  type="email"
                  id="edit-email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${validationErrors.email ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  required
                />
                {validationErrors.email && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.email}</p>
                )}
              </div>
              
              <div className="mb-4">
                <label htmlFor="edit-password" className="block text-gray-700 font-serif mb-2">
                  New Password (leave blank to keep current password)
                </label>
                <input
                  type="password"
                  id="edit-password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className={`w-full px-3 py-2 border ${validationErrors.password ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  minLength={6}
                />
                {validationErrors.password && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.password}</p>
                )}
              </div>
              
              <div className="mb-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    name="isActive"
                    checked={formData.isActive}
                    onChange={handleInputChange}
                    className="h-4 w-4 text-[#c0a483] focus:ring-[#c0a483] border-gray-300 rounded"
                  />
                  <span className="ml-2 text-gray-700 font-serif">Active</span>
                </label>
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setValidationErrors({});
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-serif"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black text-white rounded-md hover:bg-[#c0a483] font-serif flex items-center"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    'Update'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      
      {/* Delete Confirmation Modal */}
      {showDeleteModal && currentSalesRep && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden"
          >
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-medium text-gray-900 font-serif">Confirm Deletion</h3>
            </div>
            
            <div className="p-6">
              <p className="text-gray-700 font-serif mb-6">
                Are you sure you want to delete the sales representative <strong>{currentSalesRep.username}</strong>? This action cannot be undone.
              </p>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-serif"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-serif"
                >
                  Delete
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
      
      {/* Reset Password Modal */}
      {showResetPasswordModal && currentSalesRep && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden"
          >
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-medium text-gray-900 font-serif">Reset Password</h3>
            </div>
            
            <form onSubmit={handleResetPassword} className="p-6">
              <div className="mb-6">
                <label htmlFor="new-password" className="block text-gray-700 font-serif mb-2">New Password</label>
                <input
                  type="password"
                  id="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full px-3 py-2 border ${validationErrors.newPassword ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  required
                  minLength={6}
                />
                {validationErrors.newPassword && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.newPassword}</p>
                )}
              </div>
              
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowResetPasswordModal(false);
                    setValidationErrors({});
                    setNewPassword('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 font-serif"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-black text-white rounded-md hover:bg-[#c0a483] font-serif flex items-center"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Processing...
                    </>
                  ) : (
                    'Reset Password'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default SalesRepManagement; 