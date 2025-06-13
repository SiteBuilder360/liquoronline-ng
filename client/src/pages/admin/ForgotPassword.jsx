import { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

const ForgotPassword = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [userType, setUserType] = useState("admin"); // admin, sales, superadmin

  // Get email and userType from location state (passed from login page)
  useEffect(() => {
    if (location.state?.email) {
      setEmail(location.state.email);
    }
    if (location.state?.userType) {
      setUserType(location.state.userType);
    }
  }, [location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setMessage("");

    try {
      // First validate that the user exists in the appropriate system
      let checkEndpoint = '';
      
      if (userType === 'sales') {
        checkEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/sales-rep/check-user-exists';
      } else {
        checkEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/admin/check-user-exists';
      }

      // Check if user exists in the appropriate system
      const checkResponse = await axios.post(checkEndpoint, {
        email,
        role: userType === 'superadmin' ? 'superadmin' : undefined
      });

      if (!checkResponse.data.exists) {
        let errorMessage = '';
        if (userType === 'sales') {
          errorMessage = 'No sales representative account found with this email address.';
        } else if (userType === 'superadmin') {
          errorMessage = 'No super administrator account found with this email address.';
        } else {
          errorMessage = 'No administrator account found with this email address.';
        }
        setError(errorMessage);
        return;
      }

      // If user exists, proceed to send reset code
      let apiEndpoint = '';
      
      if (userType === 'sales') {
        apiEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/sales-rep/forgot-password';
      } else {
        // Both admin and superadmin use the same endpoint
        apiEndpoint = import.meta.env.VITE_API_BASE_URL + '/api/admin/forgot-password';
      }

      const requestPayload = { email };
      
      // For admin endpoints, include role information
      if (userType !== 'sales') {
        requestPayload.role = userType === 'superadmin' ? 'superadmin' : 'admin';
      }

      const response = await axios.post(apiEndpoint, requestPayload);

      setMessage(response.data.message || response.data.msg || "Reset code sent to your email");
      // Navigate to reset password page after successful code sending
      setTimeout(() => {
        navigate("/admin/reset-password", { 
          state: { 
            email, 
            userType 
          } 
        });
      }, 1500);
    } catch (err) {
      console.error("Error:", err.response?.data);
      if (err.response?.status === 404) {
        let errorMessage = '';
        if (userType === 'sales') {
          errorMessage = 'Sales representative not found with this email';
        } else if (userType === 'superadmin') {
          errorMessage = 'Super administrator not found with this email';
        } else {
          errorMessage = 'Administrator not found with this email';
        }
        setError(errorMessage);
      } else {
        setError(err.response?.data?.message || err.response?.data?.msg || "An error occurred. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div>
          <h2 className="mt-6 text-center text-3xl font-serif font-bold text-gray-900">
            Reset Your Password
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            {userType === 'sales' 
              ? 'Enter your sales representative email address and we\'ll send you a code to reset your password.'
              : userType === 'superadmin'
                ? 'Enter your super administrator email address and we\'ll send you a code to reset your password.'
                : 'Enter your administrator email address and we\'ll send you a code to reset your password.'
            }
          </p>
          {/* Show user type indicator */}
          <div className="mt-4 text-center">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#c0a483] text-white">
              {userType === 'sales' ? 'Sales Representative' : 
               userType === 'superadmin' ? 'Super Administrator' : 'Administrator'}
            </span>
          </div>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {message && (
            <div className="rounded-md bg-green-50 p-4">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm font-medium text-green-800">{message}</p>
                </div>
              </div>
            </div>
          )}
          {error && (
            <div className="rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="ml-3">
                  <p className="text-sm font-medium text-red-800">{error}</p>
                </div>
              </div>
            </div>
          )}
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="email" className="sr-only">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 rounded-t-md focus:outline-none focus:ring-[#c0a483] focus:border-[#c0a483] focus:z-10 sm:text-sm"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-black hover:bg-[#c0a483] focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-[#c0a483] transition-colors duration-300"
            >
              {loading ? "Sending..." : "Send Reset Code"}
            </button>
          </div>
        </form>
        <div className="text-center">
          <Link
            to="/admin"
            className="font-medium text-[#c0a483] hover:text-black transition-colors duration-300"
          >
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword; 