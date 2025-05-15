import { Navigate, useLocation } from 'react-router-dom';
import { useSalesRepAuth } from '../../contexts/SalesRepAuthContext';
import { useAdminAuth } from '../../contexts/AdminAuthContext';

// This component ensures only sales representatives can access specific routes
const ProtectedSalesRepRoute = ({ element }) => {
  const { isAuthenticated: isSalesRepAuthenticated, loading: salesRepLoading } = useSalesRepAuth();
  const { isAuthenticated: isAdminAuthenticated } = useAdminAuth();
  const location = useLocation();

  // Show loading if authentication is being checked
  if (salesRepLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  // If admin is authenticated, redirect them to admin dashboard
  if (isAdminAuthenticated) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  // If sales rep is authenticated, return the protected element
  if (isSalesRepAuthenticated) {
    return element;
  }

  // Otherwise, redirect to login page
  return <Navigate to="/admin" state={{ from: location }} replace />;
};

export default ProtectedSalesRepRoute; 