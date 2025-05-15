import { useRef, useEffect, useState } from 'react';
import { LazyLoadImage } from 'react-lazy-load-image-component';
import 'react-lazy-load-image-component/src/effects/blur.css';

const OptimizedImage = ({
  src,
  alt,
  className = '',
  width,
  height,
  placeholderSrc,
  onError,
  style = {},
  ...props
}) => {
  const [imgSrc, setImgSrc] = useState(src);
  const imgRef = useRef(null);
  
  // Handle image loading errors
  const handleError = (e) => {
    if (onError) {
      onError(e);
    } else if (placeholderSrc) {
      setImgSrc(placeholderSrc);
    }
  };

  // Update source if the src prop changes
  useEffect(() => {
    setImgSrc(src);
  }, [src]);

  // Default style with better object-fit handling
  const combinedStyle = {
    maxWidth: '100%',
    height: 'auto',
    display: 'block',
    margin: '0 auto',
    ...style
  };

  return (
    <LazyLoadImage
      ref={imgRef}
      src={imgSrc}
      alt={alt || 'Image'}
      className={className}
      effect="blur"
      width={width}
      height={height}
      onError={handleError}
      style={combinedStyle}
      placeholderSrc={placeholderSrc || '/placeholder.png'}
      {...props}
    />
  );
};

export default OptimizedImage; 