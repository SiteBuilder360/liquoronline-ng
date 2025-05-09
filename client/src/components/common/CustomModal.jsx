import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';

/**
 * A portal-based modal component that renders directly into the document body
 * to avoid any CSS conflicts or z-index issues
 */
const CustomModal = ({ isOpen, onClose, children, size = 'md' }) => {
  // Prevent body scrolling when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }

    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);

  // If the modal is not open, don't render anything
  if (!isOpen) return null;

  // Size classes for the modal content
  const sizeClasses = {
    sm: 'w-full max-w-md',
    md: 'w-full max-w-lg',
    lg: 'w-full max-w-2xl',
    xl: 'w-full max-w-4xl',
    full: 'w-full mx-4'
  };

  // Create the modal content
  const modalContent = (
    <div 
      className="fixed inset-0 flex items-center justify-center z-[9999]"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0)',
        backdropFilter: 'blur(2px)'
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black opacity-50"></div>
      
      {/* Modal Content */}
      <div 
        className={`${sizeClasses[size] || sizeClasses.md} bg-white rounded-lg shadow-xl overflow-auto m-4 z-[10000] relative`}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );

  // Use portal to render the modal directly into the document body
  // This avoids any potential CSS conflicts with parent components
  return ReactDOM.createPortal(
    modalContent,
    document.body
  );
};

export default CustomModal; 