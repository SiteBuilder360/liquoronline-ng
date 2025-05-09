/**
 * Formats a date string or Date object to a readable string format
 * @param {string|Date} dateString - Date string or Date object to format
 * @param {Object} options - Formatting options
 * @param {boolean} options.includeTime - Whether to include the time in the formatted date
 * @returns {string} Formatted date string
 */
export const formatDate = (dateString, options = {}) => {
  if (!dateString) return '-';
  
  try {
    const date = new Date(dateString);
    
    // Check if date is valid
    if (isNaN(date.getTime())) {
      return dateString; // Return the original string if it's not a valid date
    }
    
    const { includeTime = false } = options;
    
    // Format date 
    const formattedDate = date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      ...(includeTime ? {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      } : {})
    });
    
    return formattedDate;
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString;
  }
};

export default formatDate; 