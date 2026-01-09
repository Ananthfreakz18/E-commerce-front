import React, { useState, useEffect } from 'react';
import './ProductImage.css';

const ProductImage = ({ src, alt, className = '', fallback }) => {
  const [imageSrc, setImageSrc] = useState(src);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const defaultFallback = fallback || 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800&h=800&fit=crop&auto=format&q=90';

  // Update imageSrc when src prop changes
  useEffect(() => {
    if (src) {
      setImageSrc(src);
      setLoading(true);
      setError(false);
    }
  }, [src]);

  const handleError = () => {
    if (!error && imageSrc !== defaultFallback) {
      setError(true);
      setImageSrc(defaultFallback);
      setLoading(false);
    }
  };

  const handleLoad = () => {
    setLoading(false);
  };

  return (
    <div className={`product-image-wrapper ${className}`}>
      {loading && (
        <div className="image-loading">
          <div className="loading-spinner"></div>
        </div>
      )}
      <img
        src={imageSrc || defaultFallback}
        alt={alt || 'Product image'}
        className={`product-image ${loading ? 'loading' : ''}`}
        onError={handleError}
        onLoad={handleLoad}
        loading="lazy"
      />
    </div>
  );
};

export default ProductImage;
