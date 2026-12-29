export type WallpaperTier = 'free' | 'pack' | 'ai';
export type WallpaperCategory = 'nature' | 'architecture' | 'studio';

export interface ResolutionOption {
  id: '5k' | '16-10' | '4k';
  label: string;
  dimensions: string;
  ratio: string;
  width: number;
  height: number;
  sizeLabel: string;
  ctaLabel: string;
  aspectClass: string;
}

export interface WallpaperItem {
  id: string;
  title: string;
  creator: string;
  creditPrefix: string;
  tier: WallpaperTier;
  price?: number;
  category: WallpaperCategory;
  collection: string;
  badgeRes: '5K' | '4K';
  description: string;
  colorProfile: string;
  format: string;
  license: string;
  imageSrc?: string;
  procedural?: 'atlantic-twilight';
  remixHint: string;
  isFeaturedPack?: boolean;
  sceneCount?: number;
  aspectLabel?: string;
}

export const RESOLUTION_OPTIONS: ResolutionOption[] = [
  {
    id: '5k',
    label: '5K Retina',
    dimensions: '5120 × 2880',
    ratio: '16:9',
    width: 5120,
    height: 2880,
    sizeLabel: '14.8 MB',
    ctaLabel: 'Download 5K Wallpaper',
    aspectClass: 'aspect-video',
  },
  {
    id: '16-10',
    label: 'MacBook Pro 16:10',
    dimensions: '3456 × 2234',
    ratio: '16:10',
    width: 3456,
    height: 2234,
    sizeLabel: '11.2 MB',
    ctaLabel: 'Download 16:10 Wallpaper',
    aspectClass: 'aspect-[16/10]',
  },
  {
    id: '4k',
    label: '4K UHD Laptop',
    dimensions: '3840 × 2160',
    ratio: '16:9',
    width: 3840,
    height: 2160,
    sizeLabel: '8.4 MB',
    ctaLabel: 'Download 4K Wallpaper',
    aspectClass: 'aspect-video',
  },
];

export const FEATURED_PACK: WallpaperItem = {
  id: 'nordic-timber-vol-04',
  title: 'Nordic Timber Vol. 04',
  creator: 'Deskframe Editions',
  creditPrefix: 'Curated by',
  tier: 'pack',
  price: 12,
  category: 'architecture',
  collection: 'Architectural Calm',
  badgeRes: '5K',
  description:
    'Warm cedar slats, sunlit travertine, and quiet studio shadows calibrated for 16:9 and 16:10 laptop displays.',
  colorProfile: 'Display P3',
  format: 'PNG · Lossless',
  license: 'Personal Desktop',
  imageSrc: '/images/hero_nordic_timber.jpg',
  remixHint:
    'warm cedar wood slats meeting sunlit travertine wall, morning diagonal window shadows',
  isFeaturedPack: true,
  sceneCount: 14,
  aspectLabel: '16:9 & 16:10',
};

export const GALLERY_WALLPAPERS: WallpaperItem[] = [
  {
    id: 'alpine-dawn-mist',
    title: 'Alpine Dawn Mist',
    creator: 'Clara Lindqvist',
    creditPrefix: 'Photographed by',
    tier: 'free',
    category: 'nature',
    collection: 'Quiet Landscapes',
    badgeRes: '5K',
    description:
      'Soft morning mist drifting over pine ridges, color-graded for low-glare daytime focus on Retina and OLED laptop panels.',
    colorProfile: 'Display P3',
    format: 'PNG · Lossless',
    license: 'Personal Desktop',
    imageSrc: '/images/wp_alpine_dawn.jpg',
    remixHint:
      'soft morning mist drifting between dark pine mountain ridges at alpine dawn, calm muted sage sky',
  },
  {
    id: 'kyoto-moss-garden',
    title: 'Kyoto Moss Garden',
    creator: 'Kenji Sato',
    creditPrefix: 'Photographed by',
    tier: 'free',
    category: 'nature',
    collection: 'Quiet Landscapes',
    badgeRes: '5K',
    description:
      'Filtered morning light settling across velvety moss mounds and weathered basalt stepping stones in a secluded temple courtyard.',
    colorProfile: 'Display P3',
    format: 'PNG · Lossless',
    license: 'Personal Desktop',
    imageSrc: '/images/wp_kyoto_moss.jpg',
    remixHint:
      'tranquil Kyoto moss garden with dark basalt stepping stones and dappled morning maple sunlight',
  },
  {
    id: 'terracotta-dune-study',
    title: 'Terracotta Dune Study',
    creator: 'Amara Okafor',
    creditPrefix: 'Photographed by',
    tier: 'pack',
    price: 9,
    category: 'nature',
    collection: 'Warm Earth',
    badgeRes: '5K',
    description:
      'Sweeping desert ridges sculpted by wind, balancing warm ochre highlights with calm deep umber shadow for late-afternoon work.',
    colorProfile: 'Display P3',
    format: 'PNG · Lossless',
    license: 'Personal Desktop',
    imageSrc: '/images/wp_terracotta_dune.jpg',
    remixHint:
      'wind-sculpted terracotta desert sand dunes at golden hour, sweeping S-curve ridge and deep umber shadows',
  },
  {
    id: 'travertine-archways',
    title: 'Travertine Archways',
    creator: 'Henrik Holm',
    creditPrefix: 'Photographed by',
    tier: 'pack',
    price: 12,
    category: 'architecture',
    collection: 'Architectural Calm',
    badgeRes: '5K',
    description:
      'Ordered limestone corridors catching midday light against garden foliage, composed with quiet central symmetry.',
    colorProfile: 'Display P3',
    format: 'PNG · Lossless',
    license: 'Personal Desktop',
    imageSrc: '/images/wp_travertine_arch.jpg',
    remixHint:
      'minimalist sunlit travertine stone archways in sequence overlooking lush green courtyard trees',
  },
  {
    id: 'linen-ceramic-light',
    title: 'Linen & Ceramic Light',
    creator: 'Elena Rossi',
    creditPrefix: 'Photographed by',
    tier: 'free',
    category: 'architecture',
    collection: 'Architectural Calm',
    badgeRes: '4K',
    description:
      'Unbleached Belgian linen beside a matte stoneware vessel on pale limestone, leaving generous left-side calm for desktop icons.',
    colorProfile: 'sRGB / Display P3',
    format: 'PNG · Lossless',
    license: 'Personal Desktop',
    imageSrc: '/images/wp_ceramic_still.jpg',
    remixHint:
      'raw unbleached linen curtain beside matte cream stoneware vase on a limestone ledge, soft side window shadows',
  },
  {
    id: 'atlantic-twilight-horizon',
    title: 'Atlantic Twilight Horizon',
    creator: 'Jonas Weber',
    creditPrefix: 'Composed by',
    tier: 'free',
    category: 'nature',
    collection: 'Quiet Landscapes',
    badgeRes: '5K',
    description:
      'A serene horizon study where muted slate-blue dusk settles gently across calm Atlantic swells for distraction-free evening focus.',
    colorProfile: 'Display P3',
    format: 'PNG · Lossless',
    license: 'Personal Desktop',
    procedural: 'atlantic-twilight',
    remixHint:
      'calm Atlantic ocean horizon at twilight, muted slate-blue sky fading into soft pewter mist and dark tranquil water',
  },
];

export const ALL_CATALOG_WALLPAPERS: WallpaperItem[] = [
  FEATURED_PACK,
  ...GALLERY_WALLPAPERS,
];

export function getWallpaperById(id: string | null | undefined): WallpaperItem {
  if (!id) return GALLERY_WALLPAPERS[0];
  return (
    ALL_CATALOG_WALLPAPERS.find((item) => item.id === id) ??
    GALLERY_WALLPAPERS[0]
  );
}

export function getRelatedWallpapers(current: WallpaperItem): WallpaperItem[] {
  const sameCollection = ALL_CATALOG_WALLPAPERS.filter(
    (item) => item.collection === current.collection && item.id !== 'nordic-timber-vol-04'
  );
  if (sameCollection.length >= 3) {
    return sameCollection.slice(0, 3);
  }
  const combined = [...sameCollection];
  for (const candidate of GALLERY_WALLPAPERS) {
    if (!combined.some((item) => item.id === candidate.id)) {
      combined.push(candidate);
    }
    if (combined.length >= 3) break;
  }
  return combined;
}

export const AI_SCENE_STORAGE_KEY = 'deskframe:ai-scenes';
export const SAVED_IDS_STORAGE_KEY = 'deskframe:saved-ids';

export function slugifyFileName(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
