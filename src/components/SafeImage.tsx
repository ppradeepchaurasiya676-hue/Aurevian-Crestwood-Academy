import { useState } from 'react';
import { Flower2 } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#E0F2FE] via-[#FFFCF5] to-[#FEF3C7] text-[#0369A1] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Flower2 className="w-10 h-10 mb-2 opacity-75" strokeWidth={1.6} />
        <span className="font-display text-sm font-semibold text-[#1E293B]">{fallbackLabel || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      loading="lazy"
    />
  );
}
