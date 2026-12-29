'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import {
  AlertCircle,
  Bookmark,
  Check,
  Download,
  History,
  Loader2,
  LogIn,
  LogOut,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  AI_SCENE_STORAGE_KEY,
  FEATURED_PACK,
  GALLERY_WALLPAPERS,
  RESOLUTION_OPTIONS,
  WallpaperItem,
  getWallpaperById,
} from '@/lib/wallpapers';
import { downloadWallpaperPng } from '@/lib/download';
import { useFirebase } from '@/components/FirebaseProvider';
import TopNav from '@/components/TopNav';
import Footer, { FooterInfoTopic } from '@/components/Footer';
import InfoModal, { InfoModalContent } from '@/components/InfoModal';
import WallpaperArtwork from '@/components/WallpaperArtwork';

type FilterId = 'all' | 'free' | 'pack' | 'nature' | 'architecture' | 'saved';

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

export default function GalleryView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const promptInputRef = useRef<HTMLInputElement>(null);
  const remixParam = searchParams.get('remix');

  const {
    user,
    authReady,
    isSigningIn,
    syncError,
    savedIds,
    promptHistory,
    signInWithGoogle,
    logOut,
    toggleSavedWallpaper,
    recordStudioPrompt,
    removeStudioPromptItem,
    clearSyncError,
  } = useFirebase();

  const initialRemix = useMemo(
    () => (remixParam ? getWallpaperById(remixParam) : null),
    [remixParam]
  );

  const [activeFilter, setActiveFilter] = useState<FilterId>('all');
  const [query, setQuery] = useState(() => initialRemix?.remixHint ?? '');
  const [remixItem, setRemixItem] = useState<WallpaperItem | null>(
    () => initialRemix
  );
  const [aiScenes, setAiScenes] = useState<WallpaperItem[]>([]);
  const [latestGenerated, setLatestGenerated] = useState<WallpaperItem | null>(
    null
  );

  const [isGenerating, setIsGenerating] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);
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
          if (Array.isArray(parsed) && parsed.length > 0) {
            setAiScenes(parsed);
            setLatestGenerated(parsed[0]);
          }
        }
      } catch {
        // Ignore storage read errors
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  // Scroll smoothly to AI studio when arriving with ?remix=<id>
  useEffect(() => {
    if (!remixParam) return;
    const el = document.getElementById('ai-studio');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    const timer = window.setTimeout(() => promptInputRef.current?.focus(), 250);
    return () => window.clearTimeout(timer);
  }, [remixParam]);

  const persistAiScenes = (items: WallpaperItem[]) => {
    setAiScenes(items);
    try {
      sessionStorage.setItem(
        AI_SCENE_STORAGE_KEY,
        JSON.stringify(items.slice(0, 6))
      );
    } catch {
      // Ignore quota errors for large base64 images
    }
  };

  const handleOpenPackModal = () => {
    setModalContent({
      eyebrow: 'Featured Pro Pack · 14 Scenes · 5K',
      title: 'Nordic Timber Vol. 04',
      paragraphs: [
        'A cohesive monograph of sunlit cedar architecture, honed travertine corridors, and warm studio light calibrated for 16:9 and 16:10 Retina displays.',
        'Download the featured lead plate now to test color balance and framing on your laptop, or inspect the pack in Preview Mode.',
      ],
      specs: [
        { label: 'Included Scenes', value: '14 Wallpapers' },
        { label: 'Resolution', value: '5120 × 2880' },
        { label: 'Color Profile', value: 'Display P3' },
        { label: 'Price', value: '$12 USD' },
      ],
      ctaLabel: 'Inspect Lead Scene',
      onCtaClick: () => {
        setModalContent(null);
        router.push(`/preview?id=${FEATURED_PACK.id}`);
      },
    });
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      setGenerationError(
        'Describe a calm scene (for example, “misty cedar cabin at dawn”) before generating.'
      );
      promptInputRef.current?.focus();
      return;
    }

    setGenerationError(null);
    setIsGenerating(true);

    try {
      const response = await fetch('/api/studio/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: trimmed,
          remixSource:
            remixItem?.imageSrc && remixItem.imageSrc.startsWith('/images/')
              ? remixItem.imageSrc
              : undefined,
        }),
      });

      const data = (await response.json()) as {
        id?: string;
        title?: string;
        prompt?: string;
        imageUrl?: string;
        isRemix?: boolean;
        error?: string;
      };

      if (!response.ok || !data.imageUrl) {
        setGenerationError(
          data.error || 'Could not generate scene. Please try again.'
        );
        return;
      }

      const title = data.title || 'Custom Studio Scene';
      const generatedItem: WallpaperItem = {
        id: data.id || `ai-${Date.now()}`,
        title,
        creator: data.isRemix
          ? `Remix of ${remixItem?.title}`
          : 'AI Scene Studio',
        creditPrefix: 'Generated by',
        tier: 'ai',
        category: 'studio',
        collection: 'AI Studio',
        badgeRes: '5K',
        description: `Custom 16:9 widescreen desktop scene created from prompt: “${trimmed}”. Exported in crisp lossless PNG for Retina and OLED displays.`,
        colorProfile: 'Display P3',
        format: 'PNG · Lossless',
        license: 'Personal Desktop',
        imageSrc: data.imageUrl,
        remixHint: trimmed,
      };

      setLatestGenerated(generatedItem);
      persistAiScenes([generatedItem, ...aiScenes]);
      void recordStudioPrompt(title, trimmed, remixItem?.id);
      setRemixItem(null);
    } catch {
      setGenerationError(
        'Network error while connecting to the AI Scene Studio. Please try again.'
      );
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadGenerated = async (item: WallpaperItem) => {
    setDownloadingId(item.id);
    try {
      await downloadWallpaperPng(item, RESOLUTION_OPTIONS[0]);
      setDownloadedId(item.id);
      setTimeout(() => setDownloadedId(null), 2200);
    } catch {
      setGenerationError('Unable to export PNG for this scene.');
    } finally {
      setDownloadingId(null);
    }
  };

  const filteredWallpapers = useMemo(() => {
    const searchLower = query.trim().toLowerCase();
    const filterBySearch =
      searchLower.length > 0 && !remixItem && searchLower.length < 40;

    return GALLERY_WALLPAPERS.filter((item) => {
      if (activeFilter === 'saved' && !savedIds.includes(item.id)) return false;
      if (activeFilter === 'free' && item.tier !== 'free') return false;
      if (activeFilter === 'pack' && item.tier !== 'pack') return false;
      if (activeFilter === 'nature' && item.category !== 'nature') return false;
      if (activeFilter === 'architecture' && item.category !== 'architecture')
        return false;

      if (filterBySearch) {
        const haystack =
          `${item.title} ${item.creator} ${item.category} ${item.collection} ${item.description}`.toLowerCase();
        const hasAnyMatch = GALLERY_WALLPAPERS.some((w) =>
          `${w.title} ${w.creator} ${w.category} ${w.collection} ${w.description}`
            .toLowerCase()
            .includes(searchLower)
        );
        if (hasAnyMatch && !haystack.includes(searchLower)) return false;
      }

      return true;
    });
  }, [activeFilter, query, remixItem, savedIds]);

  const filterChips: Array<{ id: FilterId; label: string }> = [
    { id: 'all', label: 'All Wallpapers' },
    { id: 'free', label: 'Free Curated' },
    { id: 'pack', label: 'Pro Packs' },
    { id: 'nature', label: 'Nature' },
    { id: 'architecture', label: 'Architecture' },
  ];

  if (savedIds.length > 0) {
    filterChips.push({ id: 'saved', label: `Saved (${savedIds.length})` });
  }

  const countText = `${filteredWallpapers.length} ${
    filteredWallpapers.length === 1 ? 'Wallpaper' : 'Wallpapers'
  }`;

  const memberLabel =
    user?.displayName?.split(' ')[0] || user?.email?.split('@')[0] || 'Account';

  return (
    <div className="min-h-screen flex flex-col bg-light-surface text-light-on-surface">
      <TopNav activeSection="gallery" variant="gallery" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 py-8 flex flex-col gap-12">
        {/* Editorial Hero Spotlight: Featured Creator Pack */}
        <section
          id="packs"
          aria-label="Featured creator pack"
          className="rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 shadow-sm scroll-mt-24"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-center gap-3 text-[12px] leading-4">
                <span className="font-label font-semibold tracking-[0.2px] text-light-secondary">
                  Featured Pro Pack
                </span>
                <span className="text-light-outline" aria-hidden="true">
                  ·
                </span>
                <span className="font-mono text-light-on-surface-variant tabular-nums">
                  {FEATURED_PACK.sceneCount} Scenes · {FEATURED_PACK.badgeRes}
                </span>
              </div>

              <h1 className="font-display text-[36px] leading-[40px] sm:text-[52px] sm:leading-[56px] tracking-[-0.5px] text-light-on-surface text-balance">
                {FEATURED_PACK.title}
              </h1>

              <p className="font-body text-[16px] leading-6 text-light-on-surface-variant text-pretty max-w-prose">
                {FEATURED_PACK.description}
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleOpenPackModal}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[14px] leading-5 font-semibold tracking-[0.1px] hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 transition-colors duration-150 ease-out tabular-nums whitespace-nowrap shrink-0"
                >
                  Get Pack — ${FEATURED_PACK.price}
                </button>

                <Link
                  href={`/preview?id=${FEATURED_PACK.id}`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant font-label text-[14px] leading-5 font-semibold tracking-[0.1px] hover:bg-light-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary transition-colors duration-150 ease-out whitespace-nowrap shrink-0"
                >
                  Inspect in 5K
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              <Link
                href={`/preview?id=${FEATURED_PACK.id}`}
                className="group block aspect-video rounded-[16px] overflow-hidden bg-light-surface-container-high border border-light-outline-variant focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <WallpaperArtwork
                  item={FEATURED_PACK}
                  alt="Nordic Timber Vol. 04 sunlit architectural studio wallpaper"
                  priority
                  className="transition-transform duration-300 ease-out group-hover:scale-[1.015]"
                />
              </Link>
            </div>
          </div>
        </section>

        {/* Inline AI Studio Prompt Bar */}
        <section
          id="ai-studio"
          aria-label="Custom AI Wallpaper Studio"
          className="rounded-[24px] bg-light-surface-container-low border border-light-outline-variant p-6 flex flex-col gap-4 scroll-mt-24"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2">
            <div className="flex flex-col gap-1">
              <h2 className="font-title text-[20px] leading-7 tracking-[-0.2px] font-semibold text-light-on-surface">
                Custom AI Scene Studio
              </h2>
              <p className="font-body text-[14px] leading-5 text-light-on-surface-variant">
                Describe a calm desktop atmosphere or filter the curated 5K
                archive.
              </p>
            </div>
            <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant tabular-nums whitespace-nowrap shrink-0">
              Output: 5120 × 2880 · 16:9
            </span>
          </div>

          {remixItem ? (
            <div className="flex items-center justify-between gap-3 px-4 py-2 rounded-[12px] bg-light-surface-variant text-light-on-surface text-[12px]">
              <span className="font-body">
                Remixing{' '}
                <strong className="font-semibold">{remixItem.title}</strong> —
                edit the scene direction below and generate.
              </span>
              <button
                type="button"
                onClick={() => {
                  setRemixItem(null);
                  setQuery('');
                }}
                aria-label="Clear remix source"
                className="inline-flex items-center justify-center w-6 h-6 rounded-full hover:bg-light-surface-container-lowest transition-colors shrink-0"
              >
                <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          ) : null}

          <form
            onSubmit={handleGenerate}
            role="search"
            className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-0 w-full rounded-[24px] sm:rounded-full bg-light-surface-container-lowest border border-light-outline-variant p-2 sm:pl-6 sm:pr-1.5 sm:py-1.5 focus-within:border-light-primary focus-within:ring-2 focus-within:ring-light-primary/20 transition-colors duration-150 ease-out"
          >
            <div className="flex items-center flex-1 min-w-0 px-2 sm:px-0">
              <Sparkles
                className="w-4 h-4 text-light-primary mr-2.5 shrink-0"
                strokeWidth={1.75}
                aria-hidden="true"
              />
              <input
                ref={promptInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search wallpapers or describe a custom AI scene"
                placeholder="Describe a scene (e.g. 'misty cedar cabin at dawn') or search by keyword..."
                className="w-full bg-transparent border-none outline-none focus:ring-0 font-body text-[14px] leading-5 text-light-on-surface placeholder:text-light-on-surface-variant"
              />
            </div>
            <button
              type="submit"
              disabled={isGenerating}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] leading-4 font-semibold tracking-[0.2px] hover:bg-light-primary-container disabled:opacity-65 transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
            >
              {isGenerating ? (
                <>
                  <Loader2
                    className="w-3.5 h-3.5 animate-spin shrink-0"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  <span>Generating…</span>
                </>
              ) : (
                <span>{remixItem ? 'Generate Remix' : 'Generate Scene'}</span>
              )}
            </button>
          </form>

          {/* Cloud-synced prompt history */}
          {user && promptHistory.length > 0 ? (
            <div className="flex flex-col gap-2 pt-1">
              <div className="flex items-center gap-1.5 text-[12px] text-light-on-surface-variant">
                <History
                  className="w-3.5 h-3.5 shrink-0"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <span className="font-label font-semibold">
                  Recent synced prompts
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {promptHistory.slice(0, 6).map((entry) => (
                  <div
                    key={entry.id}
                    className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-[12px]"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setQuery(entry.prompt);
                        promptInputRef.current?.focus();
                      }}
                      className="font-body text-light-on-surface hover:text-light-primary transition-colors truncate max-w-[200px]"
                    >
                      {entry.title}
                    </button>
                    <button
                      type="button"
                      onClick={() => void removeStudioPromptItem(entry.id)}
                      aria-label={`Delete prompt ${entry.title}`}
                      className="inline-flex items-center justify-center w-5 h-5 rounded-full text-light-on-surface-variant hover:text-light-error hover:bg-light-surface-container transition-colors"
                    >
                      <Trash2
                        className="w-3 h-3"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          <AnimatePresence mode="wait">
            {generationError ? (
              <motion.div
                key="error"
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.18 }}
                role="alert"
                className="rounded-[16px] bg-light-error-container border border-light-error/30 px-4 py-3 flex items-start gap-2.5 text-light-on-error-container"
              >
                <AlertCircle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
                <p className="font-body text-[13px] leading-5">
                  {generationError}
                </p>
              </motion.div>
            ) : null}

            {latestGenerated ? (
              <motion.div
                key={latestGenerated.id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 4 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                className="rounded-[16px] bg-light-surface-container-lowest border border-light-outline-variant p-4 grid grid-cols-1 md:grid-cols-12 gap-5 items-center"
              >
                <Link
                  href={`/preview?id=${encodeURIComponent(latestGenerated.id)}`}
                  className="md:col-span-5 block aspect-video rounded-[12px] overflow-hidden bg-light-surface-container-high border border-light-outline-variant"
                >
                  <WallpaperArtwork item={latestGenerated} />
                </Link>
                <div className="md:col-span-7 flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <span className="font-mono text-[12px] leading-4 text-light-primary">
                      Generated · 16:9 Widescreen
                    </span>
                    <h3 className="font-headline text-[28px] leading-[32px] text-light-on-surface">
                      {latestGenerated.title}
                    </h3>
                    <p className="font-body text-[13px] leading-5 text-light-on-surface-variant line-clamp-2">
                      {latestGenerated.remixHint}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Link
                      href={`/preview?id=${encodeURIComponent(latestGenerated.id)}`}
                      className="inline-flex items-center justify-center px-4 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors whitespace-nowrap"
                    >
                      Open in Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleDownloadGenerated(latestGenerated)}
                      disabled={downloadingId === latestGenerated.id}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high font-label text-[12px] font-semibold transition-colors whitespace-nowrap"
                    >
                      {downloadedId === latestGenerated.id ? (
                        <>
                          <Check
                            className="w-3.5 h-3.5 text-light-primary"
                            strokeWidth={2}
                            aria-hidden="true"
                          />
                          <span>Downloaded</span>
                        </>
                      ) : (
                        <>
                          <Download
                            className="w-3.5 h-3.5"
                            strokeWidth={1.75}
                            aria-hidden="true"
                          />
                          <span>Download PNG</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : null}
          </AnimatePresence>
        </section>

        {/* Sync feedback notice if any */}
        {syncError ? (
          <div
            role="status"
            className="rounded-[16px] bg-light-error-container border border-light-error/30 px-4 py-2.5 flex items-center justify-between gap-3 text-light-on-error-container"
          >
            <span className="font-body text-[13px]">{syncError}</span>
            <button
              type="button"
              onClick={clearSyncError}
              aria-label="Dismiss sync message"
              className="p-1 rounded-full hover:bg-light-surface-container-lowest/40 transition-colors"
            >
              <X className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        ) : null}

        {/* Curated Gallery & Filters */}
        <section
          id="gallery"
          aria-label="Wallpaper gallery"
          className="flex flex-col gap-6 scroll-mt-24"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div
              className="flex flex-wrap items-center gap-2"
              role="group"
              aria-label="Filter wallpapers"
            >
              {filterChips.map((chip) => {
                const isActive = activeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setActiveFilter(chip.id)}
                    className={`inline-flex items-center px-4 py-2 rounded-full font-label text-[12px] leading-4 font-semibold tracking-[0.2px] transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                      isActive
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest text-light-on-surface-variant border border-light-outline-variant hover:bg-light-surface-container'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-3 text-[12px] leading-4 whitespace-nowrap shrink-0">
              <span
                id="gallery-count"
                className="font-mono text-light-on-surface-variant tabular-nums"
              >
                {countText}
              </span>
              {authReady ? (
                <>
                  <span className="text-light-outline" aria-hidden="true">
                    ·
                  </span>
                  {user ? (
                    <button
                      type="button"
                      onClick={() => void logOut()}
                      className="inline-flex items-center gap-1.5 font-label font-semibold text-light-on-surface-variant hover:text-light-on-surface transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                    >
                      <span>{memberLabel}</span>
                      <LogOut
                        className="w-3.5 h-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      disabled={isSigningIn}
                      className="inline-flex items-center gap-1.5 font-label font-semibold text-light-primary hover:underline transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                    >
                      <LogIn
                        className="w-3.5 h-3.5"
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                      <span>
                        {isSigningIn ? 'Signing in…' : 'Sign in to sync'}
                      </span>
                    </button>
                  )}
                </>
              ) : null}
            </div>
          </div>

          {/* 3-Column 16:9 Wallpaper Grid */}
          {filteredWallpapers.length === 0 ? (
            <div className="rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-12 flex flex-col items-center justify-center gap-3 text-center">
              <Bookmark
                className="w-6 h-6 text-light-outline"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <h3 className="font-headline text-[24px] leading-7 text-light-on-surface">
                No matching wallpapers
              </h3>
              <p className="font-body text-[14px] leading-5 text-light-on-surface-variant max-w-md">
                Try switching back to All Wallpapers or clearing your search
                term to browse the full curated archive.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('all');
                  setQuery('');
                }}
                className="mt-1 px-5 py-2 rounded-full bg-light-primary text-light-on-primary font-label text-[12px] font-semibold hover:bg-light-primary-container transition-colors"
              >
                Show All Wallpapers
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
              {filteredWallpapers.map((item, idx) => {
                const isSaved = savedIds.includes(item.id);
                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.24,
                      delay: Math.min(idx * 0.04, 0.2),
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="group relative h-full rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-4 shadow-sm hover:shadow-md hover:border-light-primary transition-all duration-150 ease-out flex flex-col gap-4"
                  >
                    <Link
                      href={`/preview?id=${item.id}`}
                      className="block w-full aspect-video rounded-[16px] bg-light-surface-container-high overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
                    >
                      <WallpaperArtwork
                        item={item}
                        className="transition-transform duration-300 ease-out group-hover:scale-[1.025]"
                      />
                    </Link>

                    <div className="flex items-center justify-between gap-3">
                      <Link
                        href={`/preview?id=${item.id}`}
                        className="min-w-0 flex-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
                      >
                        <h3 className="font-title text-[16px] leading-6 font-semibold text-light-on-surface truncate">
                          {item.title}
                        </h3>
                        <p
                          className={`font-body text-[12px] leading-4 tracking-[0.1px] tabular-nums truncate ${
                            item.tier === 'pack'
                              ? 'text-light-secondary'
                              : 'text-light-on-surface-variant'
                          }`}
                        >
                          {item.tier === 'pack'
                            ? `Pro Pack · $${item.price}`
                            : `Free · ${item.creator}`}
                        </p>
                      </Link>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-[12px] leading-4 text-light-on-surface-variant tabular-nums">
                          {item.badgeRes}
                        </span>
                        <button
                          type="button"
                          onClick={() => void toggleSavedWallpaper(item)}
                          aria-label={
                            isSaved
                              ? `Remove ${item.title} from saved`
                              : `Save ${item.title}`
                          }
                          aria-pressed={isSaved}
                          className={`inline-flex items-center justify-center w-8 h-8 rounded-full border transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary ${
                            isSaved
                              ? 'bg-light-surface-variant border-light-primary text-light-primary'
                              : 'bg-light-surface-container-lowest border-transparent text-light-on-surface-variant hover:bg-light-surface-container hover:border-light-outline-variant'
                          }`}
                        >
                          <Bookmark
                            className="w-3.5 h-3.5"
                            strokeWidth={1.75}
                            fill={isSaved ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </section>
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
