'use client';

import { useState } from 'react';
import { Monitor } from 'lucide-react';
import type { WallpaperItem } from '@/lib/wallpapers';
import AtlanticHorizonArt from '@/components/AtlanticHorizonArt';

interface WallpaperArtworkProps {
  item: WallpaperItem;
  className?: string;
  alt?: string;
  priority?: boolean;
}

export default function WallpaperArtwork({
  item,
  className = '',
  alt,
  priority = false,
}: WallpaperArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (item.procedural === 'atlantic-twilight') {
    return <AtlanticHorizonArt className={className} />;
  }

  if (!item.imageSrc || failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 bg-light-surface-container-high text-light-on-surface-variant px-4 text-center ${className}`}
      >
        <Monitor className="w-6 h-6 opacity-60" strokeWidth={1.5} aria-hidden="true" />
        <span className="font-headline text-lg text-light-on-surface">
          {item.title}
        </span>
      </div>
    );
  }

  return (
    <img
      src={item.imageSrc}
      alt={alt ?? `${item.title} laptop wallpaper`}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
