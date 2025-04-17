import { useState, useEffect } from 'react';
import { useAdminAuth } from '../../contexts/AdminAuthContext';
import { Cog6ToothIcon, UserIcon, EnvelopeIcon, KeyIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';
import '../../styles/admin.css';

const AdminSettings = () => {
  const { admin, loading, refreshAdmin } = useAdminAuth();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [message, setMessage] = useState({ type: '', text: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update form data when admin data is loaded
  useEffect(() => {
    if (admin) {
      setFormData(prev => ({
        ...prev,
        username: admin.username || '',
        email: admin.email || ''
      }));
    }
  }, [admin]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setMessage({ type: '', text: '' });

    try {
      // Validate passwords if changing password
      if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
        throw new Error('New passwords do not match');
      }

      const response = await fetch(import.meta.env.VITE_API_BASE_URL + '/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include',
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          currentPassword: formData.currentPassword,
          newPassword: formData.newPassword
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update settings');
      }

      // Refresh admin data
      await refreshAdmin();
      
      setMessage({ type: 'success', text: 'Settings updated successfully' });
      // Clear password fields
      setFormData(prev => ({
        ...prev,
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      }));
    } catch (error) {
      setMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#c0a483]"></div>
      </div>
    );
  }

  return (
    <div className="admin-content p-6">
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center">
          <Cog6ToothIcon className="h-6 w-6 text-[#c0a483] mr-2" />
          <h1 className="text-2xl font-serif font-semibold">Admin Settings</h1>
        </div>
      </div>
      
      {message.text && (
        <div className={`mb-6 p-4 rounded-md ${
          message.type === 'success' ? 'bg-green-50 text-green-800 border border-green-200' : 'bg-red-50 text-red-800 border border-red-200'
        }`}>
          {message.text}
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-8 border-b border-gray-200">
          <h2 className="text-xl font-serif mb-4">Account Information</h2>
          <p className="text-gray-600 mb-6">Update your admin account details and credentials.</p>
          
          <form onSubmit={handleSubmit} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <label htmlFor="username" className="block text-sm font-medium text-gray-700 font-serif mb-2 flex items-center">
                  <UserIcon className="h-5 w-5 mr-2 text-gray-500" />
                  Username
                </label>
                <input
                  type="text"
                  id="username"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] sm:text-sm h-12 px-4"
                  required
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 font-serif mb-2 flex items-center">
                  <EnvelopeIcon className="h-5 w-5 mr-2 text-gray-500" />
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] sm:text-sm h-12 px-4"
                  required
                />
              </div>
            </div>

            <div className="border-t border-gray-200 pt-8">
              <h3 className="text-lg font-serif mb-6 flex items-center">
                <ShieldCheckIcon className="h-6 w-6 mr-2 text-[#c0a483]" />
                Change Password
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 font-serif mb-2 flex items-center">
                    <KeyIcon className="h-5 w-5 mr-2 text-gray-500" />
                    Current Password
                  </label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={formData.currentPassword}
                    onChange={handleChange}
                    className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] sm:text-sm h-12 px-4"
                    required
                  />
                </div>

                <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 font-serif mb-2 flex items-center">
                      <KeyIcon className="h-5 w-5 mr-2 text-gray-500" />
                      New Password
                    </label>
                    <input
                      type="password"
                      id="newPassword"
                      name="newPassword"
                      value={formData.newPassword}
                      onChange={handleChange}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] sm:text-sm h-12 px-4"
                      placeholder="Leave blank to keep current password"
                    />
                  </div>

                  <div>
                    <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 font-serif mb-2 flex items-center">
                      <KeyIcon className="h-5 w-5 mr-2 text-gray-500" />
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      id="confirmPassword"
                      name="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="block w-full rounded-md border-gray-300 shadow-sm focus:border-[#c0a483] focus:ring-[#c0a483] sm:text-sm h-12 px-4"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-8">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-8 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings; 