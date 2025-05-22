import { useState, useEffect } from 'react';
import { 
  UserGroupIcon, 
  UserPlusIcon, 
  PencilSquareIcon, 
  TrashIcon, 
  CheckIcon, 
  XMarkIcon, 
  LockClosedIcon, 
  ShieldCheckIcon
} from '@heroicons/react/24/outline';
import { motion } from 'framer-motion';
import { toast } from 'react-toastify';

const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

const AdminManagement = () => {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showResetPasswordModal, setShowResetPasswordModal] = useState(false);
  const [currentAdmin, setCurrentAdmin] = useState(null);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    isActive: true,
  });
  const [newPassword, setNewPassword] = useState('');
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  
  useEffect(() => {
    // Check if the current user is a superadmin
    const checkIsSuper = async () => {
      try {
        const response = await fetch(`${API_URL}/admin/me`, {
          method: 'GET',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        
        const data = await response.json();
        
        if (response.ok && data.success) {
          // Set superadmin status based on role in user data
          setIsSuperAdmin(data.admin.role === 'superadmin');
        }
      } catch (error) {
        console.error('Error checking admin role:', error);
      }
    };
    
    checkIsSuper();
    fetchAdmins();
  }, []);
  
  const fetchAdmins = async () => {
    try {
      setLoading(true);
      const response = await fetch(`${API_URL}/manage-admin`, {
        method: 'GET',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setAdmins(data.admins);
      } else {
        toast.error(data.message || 'Failed to fetch administrators');
      }
    } catch (error) {
      console.error('Error fetching administrators:', error);
      toast.error('An error occurred while fetching administrators');
    } finally {
      setLoading(false);
    }
  };
  
  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    // Clear specific field validation error when user starts typing
    if (validationErrors[name]) {
      setValidationErrors({
        ...validationErrors,
        [name]: undefined
      });
    }
    
    // Set the form data
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Validate email in real-time if they're editing the email field and it's not empty
    if (name === 'email' && value.trim() !== '') {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(value)) {
        setValidationErrors(prev => ({
          ...prev,
          email: 'Please enter a valid email format (example: name@example.com)'
        }));
      }
    }
  };
  
  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    
    // Basic email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(formData.email)) {
      setValidationErrors({
        email: 'Please enter a valid email address (example: name@example.com)'
      });
      toast.error('Please enter a valid email address');
      setIsSubmitting(false);
      return;
    }
    
    try {
      const response = await fetch(`${API_URL}/manage-admin`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData)
      });
      
      const data = await response.json();
      
      if (response.ok) {
        toast.success('Administrator added successfully');
        fetchAdmins();
        setShowAddModal(false);
        setFormData({
          username: '',
          email: '',
          password: '',
          isActive: true
        });
      } else {
        // Enhanced error handling with specific messages
        if (data.errors) {
          setValidationErrors(data.errors);
          
          // Display specific error messages based on field
          if (data.errors.email) {
            if (data.errors.email.includes('exists')) {
              toast.error('This email is already in use by another administrator or super admin');
            } else if (data.errors.email.includes('valid')) {
              toast.error('Please enter a valid email address (example: name@example.com)');
            } else {
              toast.error(data.errors.email);
            }
          } else if (data.errors.username && data.errors.username.includes('exists')) {
            toast.error('This username is already in use by another administrator');
          } else {
            toast.error(data.message || 'Failed to add administrator');
          }
        } else if (data.message && data.message.includes('validation failed')) {
          // Handle mongoose validation errors
          const errorMessage = data.message || '';
          
          if (errorMessage.includes('email')) {
            toast.error('Email validation failed. Please enter a valid email address (example: name@example.com)');
            setValidationErrors({
              ...validationErrors,
              email: 'Please enter a valid email address. Make sure the format is correct (example: name@example.com).'
            });
          } else {
            toast.error('Validation failed. Please check your input and try again.');
          }
        } else {
          toast.error(data.message || 'Failed to add administrator');
        }
      }
    } catch (error) {
      console.error('Error adding administrator:', error);
      toast.error('An error occurred while adding administrator');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors({});
    
    // Basic email validation
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!emailRegex.test(formData.email)) {
      setValidationErrors({
        email: 'Please enter a valid email address (example: name@example.com)'
      });
      toast.error('Please enter a valid email address');
      setIsSubmitting(false);
      return;
    }
    
    try {
      const response = await fetch(`${API_URL}/manage-admin/${currentAdmin._id}`, {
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
        toast.success('Administrator updated successfully');
        fetchAdmins();
        setShowEditModal(false);
        setCurrentAdmin(null);
      } else {
        // Enhanced error handling with specific messages
        if (data.errors) {
          setValidationErrors(data.errors);
          
          // Show specific error message based on field
          if (data.errors.email) {
            if (data.errors.email.includes('exists')) {
              toast.error('This email is already in use by another administrator or super admin');
            } else if (data.errors.email.includes('valid')) {
              toast.error('Please enter a valid email address (example: name@example.com)');
            } else {
              toast.error(data.errors.email);
            }
          } else if (data.errors.username && data.errors.username.includes('exists')) {
            toast.error('This username is already in use by another administrator');
          } else if (data.errors.password) {
            toast.error(data.errors.password);
          } else {
            toast.error(data.message || 'Failed to update administrator');
          }
        } else if (data.message && data.message.includes('superadmin')) {
          toast.error('Cannot modify a superadmin account');
        } else if (data.message && data.message.includes('validation failed')) {
          // Handle mongoose validation errors
          const errorMessage = data.message || '';
          
          if (errorMessage.includes('email')) {
            toast.error('Email validation failed. Please enter a valid email address (example: name@example.com)');
            setValidationErrors({
              ...validationErrors,
              email: 'Please enter a valid email address. Make sure the format is correct (example: name@example.com).'
            });
          } else {
            toast.error('Validation failed. Please check your input and try again.');
          }
        } else {
          toast.error(data.message || 'Failed to update administrator');
        }
      }
    } catch (error) {
      console.error('Error updating administrator:', error);
      toast.error('An error occurred while updating administrator');
    } finally {
      setIsSubmitting(false);
    }
  };
  
  const handleDelete = async () => {
    try {
      setIsSubmitting(true);
      // Show toast with pending state
      const toastId = toast.loading(`Deleting ${currentAdmin.username}...`);
      
      const response = await fetch(`${API_URL}/manage-admin/${currentAdmin._id}`, {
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
          render: `${currentAdmin.username} deleted successfully`, 
          type: "success", 
          isLoading: false,
          autoClose: 3000
        });
        fetchAdmins();
        setShowDeleteModal(false);
        setCurrentAdmin(null);
      } else {
        // Update the toast with error message
        toast.update(toastId, { 
          render: data.message || 'Failed to delete administrator', 
          type: "error", 
          isLoading: false,
          autoClose: 5000
        });
        
        // If not found, close the modal and refresh list
        if (data.message === 'Admin not found') {
          setShowDeleteModal(false);
          setCurrentAdmin(null);
          fetchAdmins();
        }
      }
    } catch (error) {
      console.error('Error deleting administrator:', error);
      toast.error('An error occurred while deleting administrator');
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
      const response = await fetch(`${API_URL}/manage-admin/${currentAdmin._id}/reset-password`, {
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
        setCurrentAdmin(null);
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
      const toastId = toast.loading(`${currentStatus ? 'Deactivating' : 'Activating'} administrator...`);
      
      const response = await fetch(`${API_URL}/manage-admin/${id}/status`, {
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
          render: `Administrator ${!currentStatus ? 'activated' : 'deactivated'} successfully`, 
          type: "success", 
          isLoading: false,
          autoClose: 3000
        });
        fetchAdmins();
      } else {
        // Update the toast with error message
        toast.update(toastId, { 
          render: data.message || 'Failed to update status', 
          type: "error", 
          isLoading: false,
          autoClose: 5000
        });
        
        // If there was an error but the server says the admin might not exist anymore, refresh the list
        if (data.message === 'Admin not found') {
          fetchAdmins();
        }
      }
    } catch (error) {
      console.error('Error toggling status:', error);
      toast.error('An error occurred while updating status');
    }
  };
  
  const openEditModal = (admin) => {
    setCurrentAdmin(admin);
    setFormData({
      username: admin.username,
      email: admin.email,
      password: '',
      isActive: admin.isActive
    });
    setShowEditModal(true);
  };
  
  const openDeleteModal = (admin) => {
    setCurrentAdmin(admin);
    setShowDeleteModal(true);
  };
  
  const openResetPasswordModal = (admin) => {
    setCurrentAdmin(admin);
    setNewPassword('');
    setShowResetPasswordModal(true);
  };
  
  // If the current user is not a superadmin, show access denied message
  if (!isSuperAdmin) {
    return (
      <div className="admin-content p-4 sm:p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">Access Denied!</strong>
          <span className="block sm:inline"> You need superadmin privileges to access this page.</span>
        </div>
      </div>
    );
  }
  
  return (
    <div className="admin-content p-4 sm:p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <ShieldCheckIcon className="h-6 w-6 text-[#c0a483] mr-2" />
          <h1 className="text-2xl font-serif font-semibold">Administrators</h1>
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
                    Role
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
                {admins.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-4 text-center text-gray-500 font-serif">
                      No administrators found. Add one to get started.
                    </td>
                  </tr>
                ) : (
                  admins.map((admin) => (
                    <tr key={admin._id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 font-serif">
                        {admin.username}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-serif">
                        {admin.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800">
                          {admin.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span 
                          className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                            admin.isActive 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}
                        >
                          {admin.isActive ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-serif">
                        {new Date(admin.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2 flex">
                        {/* Only show action buttons for regular admins, not superadmins */}
                        {admin.role !== 'superadmin' && (
                          <>
                            <button
                              onClick={() => handleToggleStatus(admin._id, admin.isActive)}
                              className={`p-1 rounded-md ${
                                admin.isActive 
                                  ? 'text-red-600 hover:bg-red-100' 
                                  : 'text-green-600 hover:bg-green-100'
                              }`}
                              title={admin.isActive ? 'Deactivate' : 'Activate'}
                            >
                              {admin.isActive ? (
                                <XMarkIcon className="h-5 w-5" />
                              ) : (
                                <CheckIcon className="h-5 w-5" />
                              )}
                            </button>
                            
                            <button
                              onClick={() => openEditModal(admin)}
                              className="p-1 text-blue-600 hover:bg-blue-100 rounded-md"
                              title="Edit"
                            >
                              <PencilSquareIcon className="h-5 w-5" />
                            </button>
                            
                            <button
                              onClick={() => openResetPasswordModal(admin)}
                              className="p-1 text-yellow-600 hover:bg-yellow-100 rounded-md"
                              title="Reset Password"
                            >
                              <LockClosedIcon className="h-5 w-5" />
                            </button>
                            
                            <button
                              onClick={() => openDeleteModal(admin)}
                              className="p-1 text-red-600 hover:bg-red-100 rounded-md"
                              title="Delete"
                            >
                              <TrashIcon className="h-5 w-5" />
                            </button>
                          </>
                        )}
                        {admin.role === 'superadmin' && (
                          <span className="text-gray-500 italic">No actions available</span>
                        )}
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
              <h3 className="text-lg font-medium text-gray-900 font-serif">Add Administrator</h3>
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
                {!validationErrors.email && (
                  <p className="mt-1 text-gray-500 text-xs">Must be a valid email address (example: name@example.com) and not already in use</p>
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
                {!validationErrors.password && (
                  <p className="mt-1 text-gray-500 text-xs">Password must be at least 6 characters long</p>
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
                    'Add Admin'
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      
      {/* Edit Modal */}
      {showEditModal && currentAdmin && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 overflow-hidden"
          >
            <div className="bg-gray-50 px-6 py-4 border-b">
              <h3 className="text-lg font-medium text-gray-900 font-serif">Edit Administrator</h3>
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
                {!validationErrors.email && (
                  <p className="mt-1 text-gray-500 text-xs">Must be a valid email address (example: name@example.com) and not already in use</p>
                )}
              </div>
              
              <div className="mb-4">
                <label htmlFor="edit-password" className="block text-gray-700 font-serif mb-2">Password (Leave blank to keep current)</label>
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
                {!validationErrors.password && (
                  <p className="mt-1 text-gray-500 text-xs">If provided, password must be at least 6 characters long</p>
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
      {showDeleteModal && currentAdmin && (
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
                Are you sure you want to delete the administrator <strong>{currentAdmin.username}</strong>? This action cannot be undone.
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
      {showResetPasswordModal && currentAdmin && (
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
              <div className="mb-4">
                <label htmlFor="reset-password" className="block text-gray-700 font-serif mb-2">New Password</label>
                <input
                  type="password"
                  id="reset-password"
                  name="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={`w-full px-3 py-2 border ${validationErrors.newPassword ? 'border-red-500' : 'border-gray-300'} rounded-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483]`}
                  required
                  minLength={6}
                />
                {validationErrors.newPassword && (
                  <p className="mt-1 text-red-500 text-sm">{validationErrors.newPassword}</p>
                )}
                {!validationErrors.newPassword && (
                  <p className="mt-1 text-gray-500 text-xs">Password must be at least 6 characters long</p>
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

export default AdminManagement; 