import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import TopNav from '@/components/TopNav';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopNav activeSection="gallery" variant="preview" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-16 flex items-center justify-center">
        <div className="max-w-md w-full rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-8 shadow-sm flex flex-col items-center text-center gap-4">
          <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant tabular-nums">
            404 · Page not found
          </span>
          <h1 className="font-headline text-[36px] leading-[42px] text-light-on-surface text-balance">
            This frame isn’t in the archive
          </h1>
          <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
            The wallpaper or page you requested may have moved. Return to the
            curated gallery to browse 4K and 5K scenes.
          </p>
          <Link
            href="/"
            className="mt-2 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[13px] font-semibold hover:bg-light-primary-container transition-colors"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
            <span>Back to Gallery</span>
          </Link>
        </div>
      </main>
    </div>
  );
}
