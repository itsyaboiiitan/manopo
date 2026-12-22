import React, { useEffect, useRef, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

const CLOSE_ANIM_MS = 220;

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (showIOSGuide) {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
      setClosing(false);
      setRendered(true);
    } else if (rendered) {
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reduced) {
        setRendered(false);
        setClosing(false);
      } else {
        setClosing(true);
        closeTimerRef.current = window.setTimeout(() => {
          setRendered(false);
          setClosing(false);
          closeTimerRef.current = null;
        }, CLOSE_ANIM_MS);
      }
    }
  }, [showIOSGuide, rendered]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!rendered || closing) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowIOSGuide(false);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [rendered, closing]);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        aria-label="Install app"
        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-hairline-strong bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="hidden sm:inline">Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          aria-label="Install app"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-hairline-strong bg-sheet px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent whitespace-nowrap shrink-0"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Install App</span>
        </button>

        {rendered && (
          <div
            className={`fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-4 backdrop-blur-[2px] sm:items-center print-hidden ${
              closing ? 'animate-modal-backdrop-out' : 'animate-modal-backdrop-in'
            }`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            onClick={() => setShowIOSGuide(false)}
          >
            <div
              className={`w-full max-w-sm rounded-2xl border border-hairline bg-sheet p-6 shadow-xl ${
                closing ? 'animate-modal-sheet-out' : 'animate-modal-sheet-in'
              }`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <h3
                  id="ios-install-title"
                  className="font-hero text-xl font-bold text-ink"
                >
                  Install on iPhone or iPad
                </h3>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full text-ink-muted hover:bg-paper hover:text-ink"
                  aria-label="Close install instructions"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-ink-muted">
                Save this planner to your home screen so it opens instantly
                inside the bank even without cellular signal:
              </p>
              <ol className="mt-4 space-y-2.5 text-sm text-ink">
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-accent mt-0.5">
                    01
                  </span>
                  <span>
                    Tap the{' '}
                    <strong className="inline-flex items-center gap-1 font-semibold">
                      <Share className="inline h-3.5 w-3.5" aria-hidden="true" />{' '}
                      Share
                    </strong>{' '}
                    button in Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-accent mt-0.5">
                    02
                  </span>
                  <span>
                    Scroll down and tap <strong>Add to Home Screen</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="font-mono text-xs font-semibold text-accent mt-0.5">
                    03
                  </span>
                  <span>
                    Tap <strong>Add</strong> to keep your list offline.
                  </span>
                </li>
              </ol>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 min-h-[44px] w-full rounded-full bg-cta px-5 py-2 text-sm font-semibold text-cta-ink transition-colors hover:bg-cta-hover"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
