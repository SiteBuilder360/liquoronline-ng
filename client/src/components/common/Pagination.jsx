import React from 'react';

/**
 * Pagination component for navigating through multiple pages of content
 * @param {Object} props Component props
 * @param {number} props.itemsPerPage Number of items displayed per page
 * @param {number} props.totalItems Total number of items
 * @param {Function} props.paginate Function to call when page changes
 * @param {number} props.currentPage Current active page number
 * @returns {JSX.Element} Pagination component
 */
const Pagination = ({ itemsPerPage, totalItems, paginate, currentPage }) => {
  const pageNumbers = [];
  
  // Calculate total pages
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  
  // Generate page numbers
  for (let i = 1; i <= totalPages; i++) {
    pageNumbers.push(i);
  }

  // Show only a range of pages when there are many pages
  const getVisiblePageNumbers = () => {
    // Always show first page, last page, current page, and pages around current
    let pagesToShow = [];
    
    if (totalPages <= 7) {
      // If 7 or fewer pages, show all
      pagesToShow = pageNumbers;
    } else {
      // Always include first and last page
      pagesToShow.push(1);
      
      // Add ellipsis and pages around current page
      if (currentPage <= 3) {
        // Near start: show 1, 2, 3, 4, 5, ..., totalPages
        pagesToShow = pagesToShow.concat([2, 3, 4, 5, '...', totalPages]);
      } else if (currentPage >= totalPages - 2) {
        // Near end: show 1, ..., totalPages-4, totalPages-3, totalPages-2, totalPages-1, totalPages
        pagesToShow = pagesToShow.concat(['...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages]);
      } else {
        // Middle: show 1, ..., currentPage-1, currentPage, currentPage+1, ..., totalPages
        pagesToShow = pagesToShow.concat(['...', currentPage - 1, currentPage, currentPage + 1, '...', totalPages]);
      }
    }
    
    return pagesToShow;
  };

  const visiblePageNumbers = getVisiblePageNumbers();

  return (
    <nav className="mt-6 flex justify-center">
      <ul className="flex space-x-1">
        {/* Previous button */}
        <li>
          <button
            onClick={() => currentPage > 1 && paginate(currentPage - 1)}
            disabled={currentPage === 1}
            className={`px-3 py-1 rounded-md ${
              currentPage === 1
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-[#c0a483] hover:text-white border border-gray-300'
            }`}
          >
            &laquo;
          </button>
        </li>
        
        {/* Page numbers */}
        {visiblePageNumbers.map((number, index) => (
          <li key={index}>
            {number === '...' ? (
              <span className="px-3 py-1 text-gray-600">...</span>
            ) : (
              <button
                onClick={() => paginate(number)}
                className={`px-3 py-1 rounded-md ${
                  currentPage === number
                    ? 'bg-[#c0a483] text-white'
                    : 'bg-white text-gray-700 hover:bg-[#c0a483] hover:text-white border border-gray-300'
                }`}
              >
                {number}
              </button>
            )}
          </li>
        ))}
        
        {/* Next button */}
        <li>
          <button
            onClick={() => currentPage < totalPages && paginate(currentPage + 1)}
            disabled={currentPage === totalPages}
            className={`px-3 py-1 rounded-md ${
              currentPage === totalPages
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-white text-gray-700 hover:bg-[#c0a483] hover:text-white border border-gray-300'
            }`}
          >
            &raquo;
          </button>
        </li>
      </ul>
    </nav>
  );
};

export default Pagination; 