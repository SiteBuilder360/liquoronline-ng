import axios from 'axios';

// Get API base URL from environment or use default
const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

// Get all orders
export const getAllOrders = async () => {
  try {
    const res = await axios.get(`${API_URL}/sales-rep/orders`, {
      withCredentials: true
    });
    
    return res.data;
  } catch (error) {
    throw error.response?.data || { message: 'Error fetching orders' };
  }
};

// Get order details
export const getOrderDetails = async (orderId) => {
  try {
    const res = await axios.get(`${API_URL}/sales-rep/orders/${orderId}`, {
      withCredentials: true
    });
    
    return res.data;
  } catch (error) {
    throw error.response?.data || { message: 'Error fetching order details' };
  }
};

// Update order status
export const updateOrderStatus = async (orderId, status, note) => {
  try {
    const res = await axios.put(
      `${API_URL}/sales-rep/orders/${orderId}/status`,
      { status, note },
      { withCredentials: true }
    );
    
    return res.data;
  } catch (error) {
    throw error.response?.data || { message: 'Error updating order status' };
  }
}; 