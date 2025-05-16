import React, { useState, useEffect } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';

/**
 * OptimizedImage Component
 * 
 * A wrapper around LazyLoadImage that provides optimized image loading
 * with width and height attributes to prevent layout shifts
 * 
 * @param {Object} props
 * @param {string} props.src - Image source URL
 * @param {string} props.alt - Image alt text
 * @param {string} props.className - CSS classes
 * @param {string} props.effect - Loading effect (blur, opacity, etc)
 * @param {number} props.width - Image width attribute
 * @param {number} props.height - Image height attribute
 * @param {string} props.loading - Loading strategy (lazy, eager)
 * @param {Object} props.style - Additional inline styles
 */
const OptimizedImage = ({ 
  src, 
  alt, 
  className = '', 
  effect = 'blur', 
  width, 
  height, 
  loading = 'lazy',
  style = {},
  ...rest 
}) => {
  const [imageSrc, setImageSrc] = useState(src);
  
  // Update source if prop changes
  useEffect(() => {
    setImageSrc(src);
  }, [src]);

  // Handle image loading errors
  const handleError = () => {
    console.warn(`Failed to load image: ${src}`);
    // You could set a fallback image here if needed
  };

  // For above-the-fold critical images, use eager loading
  const shouldEagerLoad = loading === 'eager';
  
  // If image needs to be loaded immediately (for LCP optimization)
  if (shouldEagerLoad) {
    return (
      <img
        src={imageSrc}
        alt={alt}
        className={className}
        width={width}
        height={height}
        onError={handleError}
        style={style}
        {...rest}
      />
    );
  }

  // Use lazy loading for below-the-fold images
  return (
    <LazyLoadImage
      src={imageSrc}
      alt={alt}
      className={className}
      effect={effect}
      width={width}
      height={height}
      onError={handleError}
      style={style}
      {...rest}
    />
  );
};

export default OptimizedImage; 