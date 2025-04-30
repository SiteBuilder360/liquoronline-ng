import { Navigate } from 'react-router-dom';
import { useUserAuth } from '../../contexts/UserAuthContext';

// This component ensures only authenticated users can access protected routes
const ProtectedUserRoute = ({ element }) => {
  const { isAuthenticated, loading } = useUserAuth();

  // Show loading indicator while authentication state is being determined
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-3 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If user is not authenticated, redirect to login page
  if (!isAuthenticated) {
    return <Navigate to="/my-account" replace />;
  }

  // If user is authenticated, render the protected component
  return element;
};

export default ProtectedUserRoute; 