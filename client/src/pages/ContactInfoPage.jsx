import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { useUserAuth } from '../contexts/UserAuthContext';
import Loader from '../components/common/Loader';
import PageBanner from '../components/layout/PageBanner';
import axios from 'axios';

const ContactInfoPage = () => {
  const { user, isAuthenticated, loading: authLoading, setUser } = useUserAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetchingProfile, setFetchingProfile] = useState(false);
  const [formData, setFormData] = useState({
    phone: '',
    address: '',
    city: '',
    state: '',
    country: '',
    postalCode: ''
  });

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/my-account');
    }
  }, [isAuthenticated, authLoading, navigate]);

  // Fetch fresh user data directly from API when component mounts
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (isAuthenticated) {
        try {
          setFetchingProfile(true);
          // Add timestamp to prevent caching
          const timestamp = new Date().getTime();
          const response = await axios.get(`/api/users/profile?t=${timestamp}`, {
            headers: {
              'Cache-Control': 'no-cache',
              'Pragma': 'no-cache',
              'Expires': '0'
            }
          });
          
          if (response.data && response.data.user) {
            console.log('Profile data fetched:', response.data.user);
            
            // Force update of localStorage
            localStorage.setItem('user', JSON.stringify(response.data.user));
            
            // Update user context with fresh data
            setUser(response.data.user);
            
            // Set form data directly from API response
            setFormData({
              phone: response.data.user.phone || '',
              address: response.data.user.address || '',
              city: response.data.user.city || '',
              state: response.data.user.state || '',
              country: response.data.user.country || '',
              postalCode: response.data.user.postalCode || ''
            });
          }
        } catch (error) {
          console.error('Error fetching user profile:', error);
        } finally {
          setFetchingProfile(false);
        }
      }
    };
    
    fetchUserProfile();
    
  }, [isAuthenticated, setUser]);

  // Populate form with existing user data
  useEffect(() => {
    if (user) {
      setFormData({
        phone: user.phone || '',
        address: user.address || '',
        city: user.city || '',
        state: user.state || '',
        country: user.country || '',
        postalCode: user.postalCode || ''
      });
    }
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await axios.put('/api/users/contact-info', formData);
      
      if (response.status === 200) {
        // Update user in context and localStorage
        setUser(response.data.user);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        // Update form data with the response
        setFormData({
          phone: response.data.user.phone || '',
          address: response.data.user.address || '',
          city: response.data.user.city || '',
          state: response.data.user.state || '',
          country: response.data.user.country || '',
          postalCode: response.data.user.postalCode || ''
        });
        
        toast.success('Contact information updated successfully');
      }
    } catch (error) {
      console.error('Error updating contact info:', error);
      toast.error(error.response?.data?.message || 'Error updating contact information');
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || fetchingProfile) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <Loader />
      </div>
    );
  }

  return (
    <div className="mb-10">
      <PageBanner 
        title="Contact Information" 
        breadcrumb={[
          { label: 'Home', link: '/' },
          { label: 'Contact Information', link: null }
        ]} 
      />

      <div className="container mx-auto px-4 py-8 max-w-3xl">
        <h1 className="text-2xl font-serif font-medium mb-6">Edit Contact Information</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="bg-white p-6 shadow-sm rounded-md border border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              
              <div>
                <label htmlFor="postalCode" className="block text-sm font-medium text-gray-700 mb-1">
                  Postal/ZIP Code
                </label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="address" className="block text-sm font-medium text-gray-700 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  id="address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              
              <div>
                <label htmlFor="city" className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              
              <div>
                <label htmlFor="state" className="block text-sm font-medium text-gray-700 mb-1">
                  State/Province
                </label>
                <input
                  type="text"
                  id="state"
                  name="state"
                  value={formData.state}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
              
              <div className="md:col-span-2">
                <label htmlFor="country" className="block text-sm font-medium text-gray-700 mb-1">
                  Country
                </label>
                <input
                  type="text"
                  id="country"
                  name="country"
                  value={formData.country}
                  onChange={handleChange}
                  className="w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-[#c0a483] focus:border-[#c0a483]"
                />
              </div>
            </div>
            
            <div className="mt-6 flex justify-end">
              <button
                type="submit"
                disabled={loading}
                className="bg-black text-white py-2 px-6 uppercase font-serif transition-colors hover:bg-[#c0a483] disabled:bg-gray-400"
              >
                {loading ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ContactInfoPage; 