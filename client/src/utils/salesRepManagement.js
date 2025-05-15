/**
 * Utility functions for sales representative management
 */

const API_URL = import.meta.env.VITE_API_BASE_URL + '/api';

/**
 * Get all sales representatives
 * @returns {Promise<Array>} Array of sales representatives
 */
export const getAllSalesReps = async () => {
  try {
    const response = await fetch(`${API_URL}/manage-sales-rep`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch sales representatives');
    }
    
    return data.salesReps;
  } catch (error) {
    console.error('Error fetching sales representatives:', error);
    throw error;
  }
};

/**
 * Get a specific sales representative by ID
 * @param {string} id - Sales representative ID
 * @returns {Promise<Object>} Sales representative data
 */
export const getSalesRepById = async (id) => {
  try {
    const response = await fetch(`${API_URL}/manage-sales-rep/${id}`, {
      method: 'GET',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to fetch sales representative');
    }
    
    return data.salesRep;
  } catch (error) {
    console.error(`Error fetching sales representative (ID: ${id}):`, error);
    throw error;
  }
};

/**
 * Create a new sales representative
 * @param {Object} salesRepData - New sales representative data
 * @returns {Promise<Object>} Created sales representative data
 */
export const createSalesRep = async (salesRepData) => {
  try {
    const response = await fetch(`${API_URL}/manage-sales-rep`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(salesRepData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to create sales representative');
    }
    
    return data.salesRep;
  } catch (error) {
    console.error('Error creating sales representative:', error);
    throw error;
  }
};

/**
 * Update an existing sales representative
 * @param {string} id - Sales representative ID
 * @param {Object} salesRepData - Updated sales representative data
 * @returns {Promise<Object>} Updated sales representative data
 */
export const updateSalesRep = async (id, salesRepData) => {
  try {
    const response = await fetch(`${API_URL}/manage-sales-rep/${id}`, {
      method: 'PUT',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(salesRepData),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update sales representative');
    }
    
    return data.salesRep;
  } catch (error) {
    console.error(`Error updating sales representative (ID: ${id}):`, error);
    throw error;
  }
};

/**
 * Delete a sales representative
 * @param {string} id - Sales representative ID
 * @returns {Promise<boolean>} Success status
 */
export const deleteSalesRep = async (id) => {
  try {
    const response = await fetch(`${API_URL}/manage-sales-rep/${id}`, {
      method: 'DELETE',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to delete sales representative');
    }
    
    return true;
  } catch (error) {
    console.error(`Error deleting sales representative (ID: ${id}):`, error);
    throw error;
  }
};

/**
 * Toggle a sales representative's active status
 * @param {string} id - Sales representative ID
 * @param {boolean} isActive - New active status
 * @returns {Promise<boolean>} Success status
 */
export const toggleSalesRepStatus = async (id, isActive) => {
  try {
    const response = await fetch(`${API_URL}/manage-sales-rep/${id}/status`, {
      method: 'PATCH',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ isActive }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to update sales representative status');
    }
    
    return true;
  } catch (error) {
    console.error(`Error toggling sales representative status (ID: ${id}):`, error);
    throw error;
  }
};

/**
 * Reset a sales representative's password
 * @param {string} id - Sales representative ID
 * @param {string} newPassword - New password
 * @returns {Promise<boolean>} Success status
 */
export const resetSalesRepPassword = async (id, newPassword) => {
  try {
    const response = await fetch(`${API_URL}/manage-sales-rep/${id}/reset-password`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ newPassword }),
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      throw new Error(data.message || 'Failed to reset sales representative password');
    }
    
    return true;
  } catch (error) {
    console.error(`Error resetting sales representative password (ID: ${id}):`, error);
    throw error;
  }
}; 