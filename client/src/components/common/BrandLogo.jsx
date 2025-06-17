import React from 'react';
import { useBrandLogo } from '../../hooks/useBrandLogo';

/**
 * BrandLogo component that displays brand logo if available from carousel brands
 * @param {Object} props
 * @param {string} props.brandName - The product brand name
 * @param {string} props.className - CSS classes for styling
 * @param {string} props.size - Size preset: 'sm', 'md', 'lg', 'xl'
 * @param {boolean} props.showFallback - Whether to show brand name as fallback
 * @param {string} props.fallbackClassName - CSS classes for fallback text
 * @param {string} props.alt - Custom alt text (optional)
 * @returns {JSX.Element|null}
 */
const BrandLogo = ({ 
  brandName, 
  className = '', 
  size = 'md', 
  showFallback = true,
  fallbackClassName = '',
  alt = null
}) => {
  const { logo, loading, brandInfo } = useBrandLogo(brandName);

  // Size presets
  const sizeClasses = {
    'xs': 'h-4 w-auto max-w-16',
    'sm': 'h-6 w-auto max-w-20',
    'md': 'h-8 w-auto max-w-24',
    'lg': 'h-12 w-auto max-w-32',
    'xl': 'h-16 w-auto max-w-40'
  };

  const appliedSizeClass = sizeClasses[size] || sizeClasses.md;

  // Loading state
  if (loading) {
    return (
      <div className={`${appliedSizeClass} bg-gray-200 animate-pulse rounded ${className}`} />
    );
  }

  // Show logo if available
  if (logo && brandInfo) {
    return (
      <img
        src={logo}
        alt={alt || `${brandInfo.name} brand logo`}
        className={`${appliedSizeClass} object-contain ${className}`}
        onError={(e) => {
          e.target.style.display = 'none';
          // If image fails to load, show fallback if enabled
          if (showFallback && e.target.nextSibling) {
            e.target.nextSibling.style.display = 'block';
          }
        }}
      />
    );
  }

  // Fallback to brand name if no logo available and fallback is enabled
  if (showFallback && brandName) {
    return (
      <span className={`text-sm font-medium text-gray-600 ${fallbackClassName}`}>
        {brandName}
      </span>
    );
  }

  // Return null if no logo and no fallback
  return null;
};

/**
 * Inline BrandLogo that displays logo next to brand name
 * @param {Object} props
 * @param {string} props.brandName - The product brand name
 * @param {string} props.className - CSS classes for container
 * @param {string} props.logoSize - Size for logo
 * @param {boolean} props.showName - Whether to show brand name alongside logo
 * @returns {JSX.Element}
 */
export const InlineBrandLogo = ({ 
  brandName, 
  className = '', 
  logoSize = 'sm',
  showName = true 
}) => {
  const { logo, loading, brandInfo } = useBrandLogo(brandName);

  if (loading) {
    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <div className="h-6 w-6 bg-gray-200 animate-pulse rounded" />
        {showName && <span className="text-sm text-gray-600">{brandName}</span>}
      </div>
    );
  }

  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      {logo && brandInfo && (
        <BrandLogo 
          brandName={brandName}
          size={logoSize}
          showFallback={false}
          className="flex-shrink-0"
        />
      )}
      {showName && (
        <span className="text-sm text-gray-600 truncate">
          {brandName}
        </span>
      )}
    </div>
  );
};

export default BrandLogo; 