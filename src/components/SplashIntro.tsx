import React, { useCallback, useEffect, useRef, useState } from 'react';
import { BrandMark } from './BrandMark';

const SPLASH_SESSION_KEY = 'manopo-splash-shown';
const TARGET_AMOUNT = 1000;
const COUNT_DURATION_MS = 920;
const HOLD_BEFORE_FADE_MS = 1280;
const FADE_OUT_MS = 320;

let decidedForPageLoad = false;
let shouldShowForPageLoad = false;

function shouldShowSplash(): boolean {
  if (typeof window === 'undefined') return false;
  if (decidedForPageLoad) return shouldShowForPageLoad;
  decidedForPageLoad = true;
  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      shouldShowForPageLoad = false;
      return false;
    }
    if (window.sessionStorage.getItem(SPLASH_SESSION_KEY) === '1') {
      shouldShowForPageLoad = false;
      return false;
    }
    window.sessionStorage.setItem(SPLASH_SESSION_KEY, '1');
    shouldShowForPageLoad = true;
    return true;
  } catch {
    shouldShowForPageLoad = false;
    return false;
  }
}

export const SplashIntro: React.FC = () => {
  const [visible, setVisible] = useState<boolean>(() => shouldShowSplash());
  const [fading, setFading] = useState(false);
  const [displayAmount, setDisplayAmount] = useState(0);
  const rafRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const unmountTimerRef = useRef<number | null>(null);

  const dismissNow = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (unmountTimerRef.current !== null) {
      window.clearTimeout(unmountTimerRef.current);
      unmountTimerRef.current = null;
    }
    setFading(true);
    unmountTimerRef.current = window.setTimeout(() => {
      setVisible(false);
    }, 180);
  }, []);

  useEffect(() => {
    if (!visible) return;

    const startTime = performance.now();

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / COUNT_DURATION_MS);
      // Smooth ease-out curve so the last pesos land softly at ₱1,000
      const eased = 1 - Math.pow(1 - progress, 3);
      const stepped = Math.round((eased * TARGET_AMOUNT) / 50) * 50;
      setDisplayAmount(progress >= 1 ? TARGET_AMOUNT : Math.min(TARGET_AMOUNT, stepped));

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    holdTimerRef.current = window.setTimeout(() => {
      setFading(true);
      unmountTimerRef.current = window.setTimeout(() => {
        setVisible(false);
      }, FADE_OUT_MS);
    }, HOLD_BEFORE_FADE_MS);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        dismissNow();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (holdTimerRef.current !== null) window.clearTimeout(holdTimerRef.current);
      if (unmountTimerRef.current !== null) window.clearTimeout(unmountTimerRef.current);
    };
  }, [visible, dismissNow]);

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="ManoPo intro animation. Tap anywhere to skip."
      onClick={dismissNow}
      className={`fixed inset-0 z-50 flex cursor-pointer flex-col items-center justify-center bg-paper px-6 transition-opacity duration-300 select-none print-hidden ${
        fading ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      {/* Counting Bills Fanning Into Crimson Ampao */}
      <div className="relative flex h-44 w-44 items-end justify-center pb-2">
        {/* Bill 1 (Left — ₱100 muted blue-teal) */}
        <div
          aria-hidden="true"
          className="animate-bill-1 pointer-events-none absolute top-4 flex h-12 w-20 items-center justify-center rounded-md border border-[#FDE68A]/80 bg-[#3B3078] font-mono text-xs font-semibold text-[#FEF3C7] shadow-md"
        >
          ₱100
        </div>

        {/* Bill 2 (Center — ₱500 warm gold) */}
        <div
          aria-hidden="true"
          className="animate-bill-2 pointer-events-none absolute top-2 flex h-12 w-20 items-center justify-center rounded-md border border-[#FEF3C7]/90 bg-[#B45309] font-mono text-xs font-semibold text-[#FFFBEB] shadow-md"
        >
          ₱500
        </div>

        {/* Bill 3 (Right — ₱1,000 polymer teal-blue) */}
        <div
          aria-hidden="true"
          className="animate-bill-3 pointer-events-none absolute top-4 flex h-12 w-20 items-center justify-center rounded-md border border-[#FDE68A]/80 bg-[#0F766E] font-mono text-xs font-semibold text-[#ECFDF5] shadow-md"
        >
          ₱1,000
        </div>

        {/* Crimson ManoPo Ampao Receiver */}
        <div className="animate-ampao-receive relative z-10">
          <BrandMark className="h-24 w-24 drop-shadow-[0_12px_24px_rgba(0,0,0,0.22)]" />
        </div>
      </div>

      {/* Brand Wordmark & Tabular Peso Counter */}
      <p className="mt-2 font-hero text-2xl font-bold tracking-tight text-ink">
        ManoPo
      </p>
      <p className="mt-1 font-mono text-lg font-semibold text-accent tabular-nums">
        ₱{displayAmount.toLocaleString('en-PH')}
      </p>
      <p className="mt-4 text-[11px] font-medium text-ink-subtle">
        Tap anywhere to skip
      </p>
    </div>
  );
};
