import React, { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ImageWithShimmerProps {
  src: string;
  alt: string;
  className?: string;
  onError?: () => void;
}

const ImageWithShimmer: React.FC<ImageWithShimmerProps> = ({ src, alt, className = '', onError }) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);

  return (
    <div className="relative w-full h-full">
      {/* Modern Shimmer Skeleton */}
      {!loaded && !error && (
        <div className={`absolute inset-0 overflow-hidden bg-white/[0.02] flex items-center justify-center ${className}`}>
          {/* The Shimmer Wave */}
          <div
            className="absolute inset-0"
            style={{
              background: 'linear-gradient(90deg, transparent 0%, rgba(99, 102, 241, 0.1) 50%, transparent 100%)',
              backgroundSize: '200% 100%',
              animation: 'shimmer 2s infinite ease-in-out',
            }}
          />
          {/* Pulsing Placeholder Icon */}
          <ImageIcon className="text-accent-indigo/20 animate-pulse w-8 h-8 relative z-10" />
        </div>
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} transition-opacity duration-500 ${loaded ? 'opacity-100' : 'opacity-0'}`}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setError(true);
          setLoaded(true);
          if (onError) onError();
        }}
      />
      {error && (
        <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2 text-text-muted text-sm bg-white/5 ${className}`}>
          <ImageIcon className="w-6 h-6 opacity-50" />
          <span>Failed to load</span>
        </div>
      )}
    </div>
  );
};

export default ImageWithShimmer;
