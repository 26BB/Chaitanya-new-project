import { Suspense } from 'react';
import GalleryView from '@/components/GalleryView';

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface" aria-busy="true" />
      }
    >
      <GalleryView />
    </Suspense>
  );
}
