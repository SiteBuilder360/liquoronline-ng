import { Navigate } from 'react-router-dom';
import { useUserAuth } from '../../contexts/UserAuthContext';

// Maximum age of registration data in milliseconds (5 minutes)
const MAX_REGISTRATION_AGE = 5 * 60 * 1000;

// This component protects the registration confirmation page
// Only authenticated users with a recent registration timestamp can access it
const ProtectedRegistrationRoute = ({ element }) => {
  const { isAuthenticated, user } = useUserAuth();

  // Check if registration data is recent enough to be valid
  const isValidRegistration = (timestamp) => {
    if (!timestamp) return false;
    
    const now = Date.now();
    const age = now - timestamp;
    
    return age < MAX_REGISTRATION_AGE;
  };

  // Get registration timestamp from sessionStorage or localStorage
  const registrationTimestamp = sessionStorage.getItem('registrationTimestamp');
  const backupTimestamp = localStorage.getItem('lastRegistrationTimestamp');
  const timestamp = registrationTimestamp || backupTimestamp;
  
  // Check if this is a valid registration
  const isValidRegistrationTimestamp = timestamp && isValidRegistration(parseInt(timestamp));

  console.log('ProtectedRegistrationRoute Check:', { 
    isAuthenticated, 
    hasUser: !!user, 
    registrationTimestamp, 
    backupTimestamp,
    isValidRegistrationTimestamp 
  });

  // Only allow access if user is authenticated and has a valid registration timestamp
  if (!isAuthenticated || !user || !isValidRegistrationTimestamp) {
    console.log('Protected registration route: Redirecting to home');
    return <Navigate to="/" replace />;
  }

  // If all checks pass, render the confirmation page
  return element;
};

export default ProtectedRegistrationRoute; 