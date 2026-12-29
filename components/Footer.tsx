'use client';

export type FooterInfoTopic = 'calibration' | 'licensing' | 'ai-usage';

interface FooterProps {
  onOpenInfo: (topic: FooterInfoTopic) => void;
}

export default function Footer({ onOpenInfo }: FooterProps) {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <span className="font-body text-[12px] leading-4 text-light-on-surface-variant">
          Deskframe · Curated 4K &amp; 5K Laptop Wallpapers
        </span>
        <div className="flex flex-wrap items-center justify-center gap-6">
          <button
            type="button"
            onClick={() => onOpenInfo('calibration')}
            className="font-label text-[12px] leading-4 font-semibold tracking-[0.2px] text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            Display Calibration
          </button>
          <button
            type="button"
            onClick={() => onOpenInfo('licensing')}
            className="font-label text-[12px] leading-4 font-semibold tracking-[0.2px] text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            Creator Licensing
          </button>
          <button
            type="button"
            onClick={() => onOpenInfo('ai-usage')}
            className="font-label text-[12px] leading-4 font-semibold tracking-[0.2px] text-light-on-surface-variant hover:text-light-on-surface transition-colors duration-150 ease-out whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded"
          >
            AI Usage
          </button>
        </div>
      </div>
    </footer>
  );
}
