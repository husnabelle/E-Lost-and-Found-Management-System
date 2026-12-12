import React, { useState } from 'react';
import { Lock, Package } from 'lucide-react';

interface ItemImageProps {
  src?: string;
  alt: string;
  isSensitive?: boolean;
  className?: string;
  compact?: boolean;
}

export function ItemImage({
  src,
  alt,
  isSensitive = false,
  className = 'w-full h-full object-cover',
  compact = false,
}: ItemImageProps) {
  const [failed, setFailed] = useState(false);

  if (isSensitive) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#dce9ff] via-[#e2dfff] to-[#eff4ff] flex flex-col items-center justify-center text-[#3525cd] p-3 text-center">
        <Lock className={compact ? 'w-5 h-5 mb-1' : 'w-8 h-8 mb-1.5'} />
        <span className="text-[11px] font-semibold tracking-tight">
          {compact ? 'Hidden' : 'PDPA Protected • Photo Hidden'}
        </span>
      </div>
    );
  }

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#eff4ff] via-[#e6eeff] to-[#d5e3fc] flex flex-col items-center justify-center text-[#464555] p-3 text-center">
        <Package className={compact ? 'w-5 h-5 mb-1 text-[#4f46e5]' : 'w-8 h-8 mb-1.5 text-[#4f46e5]'} />
        {!compact && <span className="text-xs font-medium text-[#464555] line-clamp-1">{alt}</span>}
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
    />
  );
}
