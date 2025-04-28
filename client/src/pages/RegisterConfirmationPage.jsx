import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircleIcon, HomeIcon, ShoppingBagIcon } from '@heroicons/react/24/outline';
import { useUserAuth } from '../contexts/UserAuthContext';

const RegisterConfirmationPage = () => {
  const navigate = useNavigate();
  const { user } = useUserAuth();

  useEffect(() => {
    document.title = 'Registration Successful - Liquor Online';
    console.log('Showing registration confirmation page');
    
    // Clean up function - only run when component unmounts
    return () => {
      // Clean up registration data when component unmounts
      sessionStorage.removeItem('registrationTimestamp');
      localStorage.removeItem('lastRegistrationTimestamp');
    };
  }, []);

  return (
    <div className="container mx-auto px-4 py-16">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="max-w-2xl mx-auto bg-white rounded-lg shadow-sm p-8"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircleIcon className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">Registration Successful!</h1>
          <p className="text-lg text-gray-600">Your account has been created</p>
        </div>

        <div className="bg-gray-50 rounded-lg p-6 mb-8">
          <p className="text-center text-gray-700">
            Welcome, <span className="font-semibold">{user?.username || 'New User'}</span>! Thank you for registering with Liquor Online.
          </p>
          <p className="text-center text-gray-700 mt-2">
            You're now ready to explore our collection of premium liquors and enjoy a personalized shopping experience.
          </p>
        </div>

        <div className="bg-primary bg-opacity-5 rounded-lg p-6 mb-8">
          <h2 className="font-semibold text-lg mb-3">What you can do now:</h2>
          <ul className="space-y-3">
            <li className="flex items-start">
              <span className="inline-flex items-center justify-center w-6 h-6 bg-primary text-white rounded-full mr-3 flex-shrink-0 text-xs">1</span>
              <span>Browse our extensive collection of quality spirits and wines</span>
            </li>
            <li className="flex items-start">
              <span className="inline-flex items-center justify-center w-6 h-6 bg-primary text-white rounded-full mr-3 flex-shrink-0 text-xs">2</span>
              <span>Save your favorites to your wishlist for easy reference</span>
            </li>
            <li className="flex items-start">
              <span className="inline-flex items-center justify-center w-6 h-6 bg-primary text-white rounded-full mr-3 flex-shrink-0 text-xs">3</span>
              <span>Enjoy a streamlined checkout experience with saved delivery details</span>
            </li>
          </ul>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link 
            to="/" 
            className="py-3 px-6 text-white bg-[#c0a483] hover:bg-black rounded flex items-center justify-center transition-colors duration-300"
            onClick={() => {
              sessionStorage.removeItem('registrationTimestamp');
              localStorage.removeItem('lastRegistrationTimestamp');
            }}
          >
            <HomeIcon className="h-5 w-5 mr-2" />
            Go to Home
          </Link>
          <Link 
            to="/shop" 
            className="py-3 px-6 text-gray-700 border border-gray-300 hover:bg-gray-100 rounded flex items-center justify-center transition-colors duration-300"
            onClick={() => {
              sessionStorage.removeItem('registrationTimestamp');
              localStorage.removeItem('lastRegistrationTimestamp');
            }}
          >
            <ShoppingBagIcon className="h-5 w-5 mr-2" />
            Start Shopping
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterConfirmationPage; 