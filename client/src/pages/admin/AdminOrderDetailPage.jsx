import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import { ChevronLeftIcon } from '@heroicons/react/24/outline';

const AdminOrderDetailPage = () => {
  const { orderId } = useParams();
  const navigate = useNavigate();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  
  // Status options based on order model
  const statusOptions = [
    'pending to be confirmed',
    'confirmed',
    'processing',
    'shipped',
    'delivered',
    'cancelled'
  ];
  
  // Fetch order details
  useEffect(() => {
    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/orders/${orderId}`, {
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error('Failed to fetch order details');
        }
        
        const data = await response.json();
        setOrder(data.order);
        setSelectedStatus(data.order.status);
      } catch (err) {
        console.error('Error fetching order details:', err);
        setError(err.message);
        toast.error('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };
    
    fetchOrderDetails();
  }, [orderId]);
  
  // Update order status
  const handleStatusChange = async () => {
    try {
      setUpdatingStatus(true);
      
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/api/admin/orders/${orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({ status: selectedStatus })
      });
      
      if (!response.ok) {
        throw new Error('Failed to update order status');
      }
      
      const data = await response.json();
      setOrder(prevOrder => ({
        ...prevOrder,
        status: selectedStatus,
        statusHistory: data.order.statusHistory
      }));
      
      toast.success('Order status updated successfully');
    } catch (err) {
      console.error('Error updating order status:', err);
      toast.error(err.message || 'Failed to update order status');
    } finally {
      setUpdatingStatus(false);
    }
  };
  
  // Format date
  const formatDate = (dateString) => {
    return format(new Date(dateString), 'MMM dd, yyyy h:mm a');
  };
  
  // Helper to get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending to be confirmed':
        return 'bg-yellow-100 text-yellow-800';
      case 'confirmed':
        return 'bg-blue-100 text-blue-800';
      case 'processing':
        return 'bg-purple-100 text-purple-800';
      case 'shipped':
        return 'bg-indigo-100 text-indigo-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  
  return (
    <div className="container mx-auto px-3 sm:px-4 py-6 sm:py-8">
      <div className="mb-4 sm:mb-6">
        <button
          onClick={() => navigate('/admin/dashboard/orders')}
          className="flex items-center text-indigo-600 hover:text-indigo-800"
        >
          <ChevronLeftIcon className="h-4 w-4 sm:h-5 sm:w-5 mr-1" />
          <span className="text-sm sm:text-base">Back to Orders</span>
        </button>
      </div>
      
      {loading ? (
        <div className="flex justify-center items-center h-48 sm:h-64">
          <div className="animate-spin rounded-full h-10 w-10 sm:h-12 sm:w-12 border-t-2 border-b-2 border-indigo-600"></div>
        </div>
      ) : error ? (
        <div className="bg-red-100 text-red-800 p-3 sm:p-4 rounded-md mb-4">
          Error: {error}
        </div>
      ) : !order ? (
        <div className="bg-gray-100 p-4 sm:p-6 rounded-md text-center">
          <p className="text-sm sm:text-base text-gray-600">Order not found</p>
        </div>
      ) : (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 sm:px-6 py-4 sm:py-5 border-b border-gray-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h1 className="text-lg sm:text-2xl font-bold text-gray-900">
                Order #{order.orderId}
              </h1>
              <span className={`px-2 sm:px-3 py-0.5 sm:py-1 inline-flex text-xs sm:text-sm leading-5 font-semibold rounded-full ${getStatusColor(order.status)}`}>
                {order.status}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-gray-500">
              Placed on {formatDate(order.createdAt)}
            </p>
          </div>
          
          {/* Status Update Section */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200 bg-gray-50">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Update Order Status</h3>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="block w-full sm:w-64 pl-3 pr-10 py-2 text-xs sm:text-sm border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 rounded-md"
                disabled={updatingStatus}
              >
                {statusOptions.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              <button
                onClick={handleStatusChange}
                disabled={updatingStatus || selectedStatus === order.status}
                className={`inline-flex items-center px-3 sm:px-4 py-1.5 sm:py-2 border border-transparent text-xs sm:text-sm font-medium rounded-md shadow-sm text-white ${
                  updatingStatus || selectedStatus === order.status
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500'
                }`}
              >
                {updatingStatus ? 'Updating...' : 'Update Status'}
              </button>
            </div>
          </div>
          
          {/* Customer Information */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Customer Information</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-500">Name</p>
                <p className="mt-1 text-xs sm:text-sm">{order.customerInfo.firstName} {order.customerInfo.lastName}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-500">Email</p>
                <p className="mt-1 text-xs sm:text-sm">{order.customerInfo.email}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-500">Phone</p>
                <p className="mt-1 text-xs sm:text-sm">{order.customerInfo.phone || 'N/A'}</p>
              </div>
              <div>
                <p className="text-xs sm:text-sm font-medium text-gray-500">Address</p>
                <p className="mt-1 text-xs sm:text-sm">
                  {order.customerInfo.address.street}, {order.customerInfo.address.city}, {order.customerInfo.address.state} {order.customerInfo.address.zipCode}, {order.customerInfo.address.country}
                </p>
              </div>
            </div>
          </div>
          
          {/* Order Items */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Order Items</h3>
            <div className="overflow-x-auto -mx-4 sm:mx-0">
              <div className="inline-block min-w-full align-middle px-4 sm:px-0">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Product
                      </th>
                      <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Price
                      </th>
                      <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Qty
                      </th>
                      <th scope="col" className="px-3 sm:px-6 py-2 sm:py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Total
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {order.items.map((item, index) => (
                      <tr key={index}>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            {item.image && (
                              <div className="flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10 mr-2 sm:mr-3">
                                <img className="h-8 w-8 sm:h-10 sm:w-10 rounded-md object-cover" src={item.image} alt={`Image of ${item.name}`} />
                              </div>
                            )}
                            <div>
                              <div className="text-xs sm:text-sm font-medium text-gray-900">{item.name}</div>
                              <div className="text-xs text-gray-500">
                                {item.brand && <span>{item.brand}</span>}
                                {item.size && <span> | {item.size}</span>}
                                {item.abv && <span> | {item.abv}%</span>}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                          <div className="text-xs sm:text-sm text-gray-900">
                            ${(item.salePrice || item.price).toFixed(2)}
                          </div>
                          {item.salePrice && (
                            <div className="text-xs text-gray-500 line-through">
                              ${item.price.toFixed(2)}
                            </div>
                          )}
                        </td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-500">
                          {item.quantity}
                        </td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                          ${((item.salePrice || item.price) * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
          
          {/* Order Summary */}
          <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Order Summary</h3>
            <div className="flex flex-col">
              <div className="flex justify-between py-1 sm:py-2">
                <span className="text-xs sm:text-sm text-gray-500">Subtotal</span>
                <span className="text-xs sm:text-sm font-medium">${order.subtotal.toFixed(2)}</span>
              </div>
              {order.discount > 0 && (
                <>
                  <div className="flex justify-between py-1 sm:py-2">
                    <span className="text-xs sm:text-sm text-gray-500">Discount ({order.discountPercentage}%)</span>
                    <span className="text-xs sm:text-sm font-medium text-green-600">-${order.discount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between py-1 sm:py-2">
                    <span className="text-xs sm:text-sm text-gray-500">Discount Code</span>
                    <span className="text-xs sm:text-sm font-medium">{order.discountCode}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between py-1 sm:py-2">
                <span className="text-xs sm:text-sm text-gray-500">Shipping</span>
                <span className="text-xs sm:text-sm font-medium">${order.shippingCost.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 sm:py-2">
                <span className="text-xs sm:text-sm text-gray-500">Tax</span>
                <span className="text-xs sm:text-sm font-medium">${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1 sm:py-2 border-t border-gray-200">
                <span className="text-sm sm:text-base font-medium">Total</span>
                <span className="text-sm sm:text-base font-medium">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          
          {/* Status History */}
          <div className="px-4 sm:px-6 py-3 sm:py-4">
            <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2 sm:mb-3">Status History</h3>
            <div className="flow-root">
              <ul className="-mb-8">
                {order.statusHistory.map((statusChange, idx) => (
                  <li key={idx}>
                    <div className="relative pb-8">
                      {idx !== order.statusHistory.length - 1 ? (
                        <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-gray-200" aria-hidden="true"></span>
                      ) : null}
                      <div className="relative flex space-x-3">
                        <div>
                          <span className={`h-6 w-6 sm:h-8 sm:w-8 rounded-full flex items-center justify-center ring-8 ring-white ${getStatusColor(statusChange.status)}`}>
                            <span className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-current" aria-hidden="true"></span>
                          </span>
                        </div>
                        <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-2 sm:space-x-4">
                          <div>
                            <p className="text-xs sm:text-sm text-gray-900">
                              Status changed to <span className="font-medium">{statusChange.status}</span>
                              {statusChange.note && <span> - {statusChange.note}</span>}
                            </p>
                          </div>
                          <div className="text-right text-xs sm:text-sm whitespace-nowrap text-gray-500">
                            {formatDate(statusChange.date)}
                          </div>
                        </div>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminOrderDetailPage; 