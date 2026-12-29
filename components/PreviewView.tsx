'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'motion/react';
import { Bookmark, Check, Download, Loader2, Sparkles } from 'lucide-react';
import {
  AI_SCENE_STORAGE_KEY,
  RESOLUTION_OPTIONS,
  WallpaperItem,
  getRelatedWallpapers,
  getWallpaperById,
} from '@/lib/wallpapers';
import { downloadWallpaperPng } from '@/lib/download';
import { useFirebase } from '@/components/FirebaseProvider';
import TopNav from '@/components/TopNav';
import Footer, { FooterInfoTopic } from '@/components/Footer';
import InfoModal, { InfoModalContent } from '@/components/InfoModal';
import WallpaperArtwork from '@/components/WallpaperArtwork';

const INFO_CONTENT: Record<FooterInfoTopic, InfoModalContent> = {
  calibration: {
    eyebrow: 'Color Pipeline',
    title: 'Display Calibration',
    paragraphs: [
      'Every curated frame in Deskframe is graded against Display P3 reference profiles to preserve gentle midtone separation and reduce glare during bright daylight work.',
      'For OLED and mini-LED laptops, keep True Tone balanced and brightness around 55–65% so forest greens and warm limestone tones render naturally without clipping highlights.',
    ],
    specs: [
      { label: 'Target Gamut', value: 'Display P3 / sRGB' },
      { label: 'Gamma Curve', value: '2.2 Reference' },
      { label: 'Aspect Support', value: '16:9 & 16:10' },
      { label: 'Export Bit Depth', value: 'Lossless PNG' },
    ],
  },
  licensing: {
    eyebrow: 'Usage Rights',
    title: 'Creator Licensing',
    paragraphs: [
      'Free Curated wallpapers are licensed for unlimited personal desktop use across your laptops and external monitors without attribution.',
      'Creator Packs support independent photographers and architectural studios directly. Commercial redistribution, resale, or bundling into third-party themes requires written permission.',
    ],
    specs: [
      { label: 'Personal Desktops', value: 'Included' },
      { label: 'Multi-Monitor Setup', value: 'Included' },
      { label: 'Resale & Redistribution', value: 'Not Permitted' },
    ],
  },
  'ai-usage': {
    eyebrow: 'Custom AI Studio',
    title: 'AI Scene Generation',
    paragraphs: [
      'The Custom AI Scene Studio creates original 16:9 widescreen desktop scenes from your text descriptions or remixes an existing frame while keeping calm negative space and low-glare exposure.',
      'Generated scenes stay stored locally in your browser session for instant preview and export. When signed in with Google, your prompt history syncs to your private Firestore collection.',
    ],
    specs: [
      { label: 'Output Aspect', value: '16:9 Widescreen' },
      { label: 'Export Target', value: '5120 × 2880 PNG' },
      { label: 'Prompt History Sync', value: 'Cloud Firestore' },
    ],
  },
};

function formatMenuBarClock(date: Date): string {
  return date.toLocaleString('en-US', {
    weekday: 'short',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export default function PreviewView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedId = searchParams.get('id');

  const { user, savedIds, toggleSavedWallpaper } = useFirebase();

  const [aiScenes, setAiScenes] = useState<WallpaperItem[]>([]);
  const [previewMode, setPreviewMode] = useState<'laptop' | 'raw'>('laptop');
  const [selectedResId, setSelectedResId] = useState<'5k' | '16-10' | '4k'>(
    '5k'
  );
  const [clockLabel, setClockLabel] = useState<string>('Tue 10:42 AM');

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadStatus, setDownloadStatus] = useState<string | null>(null);
  const [modalContent, setModalContent] = useState<InfoModalContent | null>(
    null
  );

  // Hydrate session AI scenes asynchronously so setState is outside sync effect body
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rawAi = sessionStorage.getItem(AI_SCENE_STORAGE_KEY);
        if (rawAi) {
          const parsed = JSON.parse(rawAi);
          if (Array.isArray(parsed)) setAiScenes(parsed);
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Update desktop simulation clock
  useEffect(() => {
    const update = () => setClockLabel(formatMenuBarClock(new Date()));
    const immediate = window.setTimeout(update, 0);
    const timer = window.setInterval(update, 30_000);
    return () => {
      window.clearTimeout(immediate);
      window.clearInterval(timer);
    };
  }, []);

  const currentItem = useMemo(() => {
    if (requestedId && requestedId.startsWith('ai-')) {
      const found = aiScenes.find((s) => s.id === requestedId);
      if (found) return found;
    }
    return getWallpaperById(requestedId);
  }, [requestedId, aiScenes]);

  const relatedItems = useMemo(
    () => getRelatedWallpapers(currentItem),
    [currentItem]
  );

  const selectedRes = useMemo(
    () =>
      RESOLUTION_OPTIONS.find((r) => r.id === selectedResId) ??
      RESOLUTION_OPTIONS[0],
    [selectedResId]
  );

  const isSaved = savedIds.includes(currentItem.id);

  const handleSelectThumbnail = (item: WallpaperItem) => {
    setDownloadStatus(null);
    router.replace(`/preview?id=${encodeURIComponent(item.id)}`, {
      scroll: false,
    });
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    setDownloadStatus(null);
    try {
      const filename = await downloadWallpaperPng(currentItem, selectedRes);
      setDownloadStatus(`Saved ${filename}`);
      setTimeout(() => setDownloadStatus(null), 3200);
    } catch {
      setDownloadStatus('Could not export image. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  const tierLabel =
    currentItem.tier === 'ai'
      ? 'AI Scene Studio'
      : currentItem.tier === 'pack'
        ? `Pro Pack · $${currentItem.price}`
        : 'Free Curated';

  const isLaptop = previewMode === 'laptop';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopNav activeSection="preview" variant="preview" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 flex flex-col gap-8">
        {/* Two-column Preview & Download Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left 8 Columns: Interactive Laptop Frame Preview & Swatches */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* Preview Mode Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div
                className="flex items-center gap-2"
                role="group"
                aria-label="Preview mode"
              >
                <button
                  type="button"
                  aria-pressed={isLaptop}
                  onClick={() => setPreviewMode('laptop')}
                  className={`inline-flex items-center px-4 py-2 rounded-full font-label text-[12px] leading-4 font-semibold tracking-[0.2px] transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isLaptop
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  Laptop Frame
                </button>
                <button
                  type="button"
                  aria-pressed={!isLaptop}
                  onClick={() => setPreviewMode('raw')}
                  className={`inline-flex items-center px-4 py-2 rounded-full font-label text-[12px] leading-4 font-semibold tracking-[0.2px] transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    !isLaptop
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  Raw Artwork
                </button>
              </div>

              <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
                {selectedRes.dimensions} · {selectedRes.ratio}
              </span>
            </div>

            {/* Laptop Frame Stage */}
            <div className="rounded-[24px] bg-light-surface-container-low border border-light-outline-variant p-5 sm:p-8 flex flex-col items-center justify-center">
              <motion.div
                layout
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                className={
                  isLaptop
                    ? 'w-full rounded-[20px] bg-light-inverse-surface p-2 sm:p-2.5 shadow-md'
                    : 'w-full rounded-[16px] overflow-hidden shadow-sm'
                }
              >
                <div
                  className={`relative ${selectedRes.aspectClass} ${
                    isLaptop ? 'rounded-[10px]' : 'rounded-[16px]'
                  } overflow-hidden bg-light-surface-container-highest transition-all duration-200`}
                >
                  <WallpaperArtwork
                    key={currentItem.id}
                    item={currentItem}
                    alt={`${currentItem.title} wallpaper preview on laptop screen`}
                    priority
                  />

                  {/* Subtle Desktop Menu Bar Simulation */}
                  {isLaptop ? (
                    <div className="absolute inset-x-0 top-0 h-6 bg-light-inverse-surface/92 px-3 sm:px-4 flex items-center justify-between text-light-inverse-on-surface backdrop-blur-[2px]">
                      <span className="font-label text-[11px] sm:text-[12px] leading-[14px] font-medium tracking-[0.2px]">
                        Deskframe OS
                      </span>
                      <span className="font-mono text-[11px] sm:text-[12px] leading-4 tabular-nums">
                        {clockLabel}
                      </span>
                    </div>
                  ) : null}
                </div>
              </motion.div>

              {/* Minimalist Laptop Base Lip */}
              {isLaptop ? (
                <div className="w-3/4 h-2 rounded-b-full bg-light-surface-container-highest border-x border-b border-light-outline-variant" />
              ) : null}
            </div>

            {/* More from this Collection */}
            <section
              aria-label="Switch wallpaper preview"
              className="flex flex-col gap-4 pt-2"
            >
              <h2 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface">
                More from {currentItem.collection}
              </h2>
              <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {relatedItems.map((thumb) => {
                  const active = thumb.id === currentItem.id;
                  return (
                    <button
                      key={thumb.id}
                      type="button"
                      onClick={() => handleSelectThumbnail(thumb)}
                      aria-label={`Preview ${thumb.title}`}
                      aria-current={active ? 'true' : undefined}
                      className={`group relative aspect-video rounded-[16px] overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-all duration-150 ${
                        active
                          ? 'border-2 border-light-primary'
                          : 'border border-light-outline-variant hover:border-light-primary'
                      }`}
                    >
                      <WallpaperArtwork
                        item={thumb}
                        alt={`${thumb.title} thumbnail`}
                        className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                      />
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* Right 4 Columns: Download & Resolution Inspector */}
          <aside className="lg:col-span-4 rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-6 shadow-sm flex flex-col gap-6">
            <header className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`font-label text-[12px] leading-4 font-semibold tracking-[0.2px] ${
                    currentItem.tier === 'pack'
                      ? 'text-light-secondary'
                      : currentItem.tier === 'ai'
                        ? 'text-light-primary'
                        : 'text-light-on-surface-variant'
                  }`}
                >
                  {tierLabel}
                </span>

                <button
                  type="button"
                  onClick={() => void toggleSavedWallpaper(currentItem)}
                  aria-label={
                    isSaved
                      ? user
                        ? 'Remove saved wallpaper from cloud'
                        : 'Remove saved wallpaper'
                      : user
                        ? 'Save wallpaper to cloud'
                        : 'Save wallpaper'
                  }
                  aria-pressed={isSaved}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-full border transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                    isSaved
                      ? 'bg-light-surface-variant border-light-primary text-light-primary'
                      : 'bg-light-surface-container-lowest text-light-on-surface border-light-outline-variant hover:bg-light-surface-container'
                  }`}
                >
                  <Bookmark
                    className="w-4 h-4"
                    strokeWidth={1.75}
                    fill={isSaved ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                </button>
              </div>

              <h1 className="font-headline text-[36px] leading-[42px] tracking-[-0.25px] text-light-on-surface text-balance pt-1">
                {currentItem.title}
              </h1>
              <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
                {currentItem.creditPrefix} {currentItem.creator}
              </p>
            </header>

            <p className="font-body text-[14px] leading-5 text-light-on-surface-variant text-pretty">
              {currentItem.description}
            </p>

            {/* Display Resolution Selector */}
            <div className="flex flex-col gap-2">
              <span className="font-label text-[12px] leading-4 font-semibold tracking-[0.2px] text-light-on-surface">
                Select Display Resolution
              </span>
              <div
                className="grid grid-cols-1 gap-1.5"
                role="radiogroup"
                aria-label="Display resolution"
              >
                {RESOLUTION_OPTIONS.map((option) => {
                  const active = option.id === selectedRes.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedResId(option.id);
                        setDownloadStatus(null);
                      }}
                      className={`flex items-center justify-between px-4 py-2.5 rounded-[16px] text-left transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                        active
                          ? 'bg-light-surface-variant border border-light-primary text-light-on-surface'
                          : 'bg-light-surface-container-lowest border border-light-outline-variant hover:bg-light-surface-container text-light-on-surface'
                      }`}
                    >
                      <span className="font-label text-[12px] leading-4 font-semibold tracking-[0.2px]">
                        {option.label}
                      </span>
                      <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant tabular-nums">
                        {option.dimensions}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Primary & Secondary Actions */}
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={handleDownload}
                disabled={isDownloading}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold tracking-[0.1px] hover:bg-light-primary-container disabled:opacity-70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-150 ease-out"
              >
                {isDownloading ? (
                  <>
                    <Loader2
                      className="w-4 h-4 animate-spin shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>Preparing PNG…</span>
                  </>
                ) : (
                  <>
                    <Download
                      className="w-4 h-4 shrink-0"
                      strokeWidth={2}
                      aria-hidden="true"
                    />
                    <span>{selectedRes.ctaLabel}</span>
                  </>
                )}
              </button>

              {downloadStatus ? (
                <div className="flex items-center justify-center gap-1.5 text-[12px] font-mono text-light-primary px-2">
                  <Check
                    className="w-3.5 h-3.5 shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span className="truncate">{downloadStatus}</span>
                </div>
              ) : null}

              <Link
                href={`/?remix=${encodeURIComponent(currentItem.id)}#ai-studio`}
                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-[14px] leading-5 font-semibold tracking-[0.1px] hover:bg-light-surface-container-high transition-colors duration-150 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <Sparkles
                  className="w-4 h-4 text-light-primary shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span>Remix in AI Studio</span>
              </Link>
            </div>

            {/* Technical Specs */}
            <dl className="border-t border-light-outline-variant pt-4 grid grid-cols-2 gap-y-2.5 gap-x-4">
              <dt className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                Color Profile
              </dt>
              <dd className="font-mono text-[12px] leading-4 text-light-on-surface text-right">
                {currentItem.colorProfile}
              </dd>

              <dt className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                File Size
              </dt>
              <dd className="font-mono text-[12px] leading-4 text-light-on-surface text-right tabular-nums">
                {selectedRes.sizeLabel}
              </dd>

              <dt className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                Format
              </dt>
              <dd className="font-mono text-[12px] leading-4 text-light-on-surface text-right">
                {currentItem.format}
              </dd>

              <dt className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                License
              </dt>
              <dd className="font-mono text-[12px] leading-4 text-light-on-surface text-right">
                {currentItem.license}
              </dd>
            </dl>
          </aside>
        </div>
      </main>

      <Footer onOpenInfo={(topic) => setModalContent(INFO_CONTENT[topic])} />

      <InfoModal
        open={Boolean(modalContent)}
        content={modalContent}
        onClose={() => setModalContent(null)}
      />
    </div>
  );
}
