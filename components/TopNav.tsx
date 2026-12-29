'use client';

import Link from 'next/link';
import { ArrowLeft, Laptop, RectangleHorizontal } from 'lucide-react';

interface TopNavProps {
  activeSection?: 'gallery' | 'packs' | 'ai-studio' | 'preview';
  variant?: 'gallery' | 'preview';
}

export default function TopNav({
  activeSection = 'gallery',
  variant = 'gallery',
}: TopNavProps) {
  const isPreview = variant === 'preview';

  return (
    <header className="sticky top-0 z-30 bg-light-surface/95 backdrop-blur-sm border-b border-light-outline-variant">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand mark */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-lg whitespace-nowrap shrink-0"
        >
          <RectangleHorizontal
            className="w-5 h-5 text-light-primary shrink-0"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <span className="font-headline text-[28px] leading-[34px] text-light-on-surface whitespace-nowrap shrink-0">
            Deskframe
          </span>
        </Link>

        {/* Zone 2: Clean single-line navigation links */}
        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-8"
        >
          <Link
            href={isPreview ? '/#gallery' : '#gallery'}
            className={`font-label text-[14px] leading-5 font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ease-out hover:text-light-on-surface ${
              activeSection === 'gallery'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Gallery
          </Link>
          <Link
            href={isPreview ? '/#packs' : '#packs'}
            className={`font-label text-[14px] leading-5 font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ease-out hover:text-light-on-surface ${
              activeSection === 'packs'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            Creator Packs
          </Link>
          <Link
            href={isPreview ? '/#ai-studio' : '#ai-studio'}
            className={`font-label text-[14px] leading-5 font-semibold whitespace-nowrap shrink-0 transition-colors duration-150 ease-out hover:text-light-on-surface ${
              activeSection === 'ai-studio'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant'
            }`}
          >
            AI Studio
          </Link>
        </nav>

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {isPreview ? (
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high font-label text-[12px] leading-4 font-semibold tracking-[0.2px] transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <ArrowLeft className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Back to Gallery</span>
            </Link>
          ) : (
            <Link
              href="/preview?id=alpine-dawn-mist"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high font-label text-[12px] leading-4 font-semibold tracking-[0.2px] transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              <Laptop className="w-3.5 h-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />
              <span>Preview Mode</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
