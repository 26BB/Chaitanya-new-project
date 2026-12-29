import { Suspense } from 'react';
import type { Metadata } from 'next';
import PreviewView from '@/components/PreviewView';

export const metadata: Metadata = {
  title: 'Wallpaper Preview & Download — Deskframe',
  description:
    'Inspect curated 4K and 5K laptop wallpapers inside an interactive laptop frame and download lossless PNG exports.',
};

export default function PreviewPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-light-surface" aria-busy="true" />
      }
    >
      <PreviewView />
    </Suspense>
  );
}
