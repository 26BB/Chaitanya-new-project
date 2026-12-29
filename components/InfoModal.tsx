'use client';

import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X } from 'lucide-react';

export interface InfoModalContent {
  title: string;
  eyebrow: string;
  paragraphs: string[];
  specs?: Array<{ label: string; value: string }>;
  ctaLabel?: string;
  onCtaClick?: () => void;
}

interface InfoModalProps {
  open: boolean;
  content: InfoModalContent | null;
  onClose: () => void;
}

export default function InfoModal({ open, content, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && content ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-light-inverse-surface/45 backdrop-blur-[2px]"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="info-modal-title"
        >
          <motion.div
            className="w-full max-w-lg rounded-[24px] bg-light-surface-container-lowest border border-light-outline-variant p-6 sm:p-8 shadow-lg flex flex-col gap-5"
            initial={{ opacity: 0, scale: 0.97, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: 6 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[12px] leading-4 text-light-secondary">
                  {content.eyebrow}
                </span>
                <h2
                  id="info-modal-title"
                  className="font-headline text-[32px] leading-[36px] text-light-on-surface"
                >
                  {content.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container text-light-on-surface hover:bg-light-surface-container-high transition-colors duration-150 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary"
              >
                <X className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-3">
              {content.paragraphs.map((text, idx) => (
                <p
                  key={idx}
                  className="font-body text-[14px] leading-6 text-light-on-surface-variant"
                >
                  {text}
                </p>
              ))}
            </div>

            {content.specs && content.specs.length > 0 ? (
              <dl className="border-t border-light-outline-variant pt-4 grid grid-cols-2 gap-y-2.5 gap-x-4">
                {content.specs.map((spec) => (
                  <div key={spec.label} className="contents">
                    <dt className="font-body text-[12px] leading-4 text-light-on-surface-variant">
                      {spec.label}
                    </dt>
                    <dd className="font-mono text-[12px] leading-4 text-light-on-surface text-right tabular-nums">
                      {spec.value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}

            <div className="flex items-center justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-full bg-light-surface-container text-light-on-surface border border-light-outline-variant hover:bg-light-surface-container-high font-label text-[13px] font-semibold transition-colors duration-150 whitespace-nowrap"
              >
                Close
              </button>
              {content.ctaLabel && content.onCtaClick ? (
                <button
                  type="button"
                  onClick={content.onCtaClick}
                  className="px-5 py-2 rounded-full bg-light-primary text-light-on-primary hover:bg-light-primary-container font-label text-[13px] font-semibold transition-colors duration-150 whitespace-nowrap"
                >
                  {content.ctaLabel}
                </button>
              ) : null}
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
