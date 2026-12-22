import React from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Moon,
  Sparkles,
  Sun,
  Upload,
} from 'lucide-react';
import { Theme } from '../hooks/useTheme';
import { BrandMark } from './BrandMark';

interface HomeHeroProps {
  theme: Theme;
  onToggleTheme: () => void;
  hasSavedList: boolean;
  isExiting?: boolean;
  onStartPlanning: () => void;
  onOpenPlanner: () => void;
  onContinueSaved: () => void;
  onTrySample: () => void;
  onOpenBackup: () => void;
}

const BOKEH_ORBS = [
  { left: '8%', top: '22%', size: 88, delay: '0s', dur: '10s' },
  { left: '24%', bottom: '16%', size: 112, delay: '1.8s', dur: '11.5s' },
  { left: '54%', top: '14%', size: 74, delay: '3.2s', dur: '9.4s' },
  { left: '78%', bottom: '18%', size: 126, delay: '1.1s', dur: '12s' },
  { left: '88%', top: '26%', size: 68, delay: '2.5s', dur: '8.8s' },
];

export const HomeHero: React.FC<HomeHeroProps> = ({
  theme,
  onToggleTheme,
  hasSavedList,
  isExiting = false,
  onStartPlanning,
  onOpenPlanner,
  onContinueSaved,
  onTrySample,
  onOpenBackup,
}) => {
  const isDark = theme === 'dark';

  return (
    <div
      className={`capiz-canvas relative flex min-h-[100dvh] flex-col justify-between overflow-x-clip print-hidden ${
        isExiting ? 'animate-hero-exit pointer-events-none' : ''
      }`}
    >
      {/* Soft Drifting Antique-Gold Bokeh Particles (CSS-only, calm & non-blocking) */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {BOKEH_ORBS.map((orb, idx) => (
          <span
            key={idx}
            className="animate-bokeh-drift absolute rounded-full"
            style={{
              left: orb.left,
              top: orb.top,
              bottom: orb.bottom,
              width: `${orb.size}px`,
              height: `${orb.size}px`,
              background: isDark
                ? 'radial-gradient(circle, rgba(234,179,8,0.22) 0%, rgba(234,179,8,0) 70%)'
                : 'radial-gradient(circle, rgba(217,119,6,0.14) 0%, rgba(217,119,6,0) 70%)',
              animationDelay: orb.delay,
              animationDuration: orb.dur,
            }}
          />
        ))}
      </div>

      {/* Unified Transparent Top Navigation */}
      <header className="relative z-20 mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="flex items-center gap-2.5 shrink-0">
          <BrandMark className="h-8 w-8 sm:h-9 sm:w-9" />
          <span className="font-hero text-xl font-bold tracking-tight text-ink sm:text-2xl">
            ManoPo
          </span>
        </div>

        <nav
          aria-label="Homepage links"
          className="hidden items-center gap-6 text-sm font-medium text-ink-muted sm:flex"
        >
          <button
            type="button"
            onClick={onTrySample}
            className="transition-colors hover:text-ink hover:underline underline-offset-4 whitespace-nowrap"
          >
            Sample List
          </button>
        </nav>

        <button
          type="button"
          onClick={onOpenPlanner}
          className="inline-flex min-h-[40px] items-center gap-1 rounded-full border border-hairline-strong bg-sheet/80 px-4 text-xs font-semibold text-ink backdrop-blur-sm transition-colors hover:border-accent hover:text-accent sm:text-sm whitespace-nowrap shrink-0"
        >
          Open planner
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      {/* Main Hero Grid */}
      <main className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 grid-cols-1 items-center gap-5 px-5 pb-10 pt-2 sm:px-8 md:grid-cols-12 md:gap-10 md:pb-16">
        {/* Right Side Centerpiece: Animated Filipino Christmas Ampao (shows cleanly above copy on mobile 375px) */}
        <div className="order-1 flex justify-center md:order-2 md:col-span-5 md:justify-end">
          <div className="relative w-full max-w-[176px] sm:max-w-[240px] md:max-w-[310px] lg:max-w-[360px]">
            {/* Warm subtle ambient lantern glow behind ampao */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[92%] w-[92%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl"
              style={{
                background: isDark
                  ? 'radial-gradient(circle, rgba(234,179,8,0.28) 0%, rgba(185,28,28,0.18) 46%, rgba(14,31,27,0) 76%)'
                  : 'radial-gradient(circle, rgba(217,119,6,0.22) 0%, rgba(159,18,57,0.12) 48%, rgba(250,246,238,0) 78%)',
              }}
              aria-hidden="true"
            />

            <div className="animate-ampao-float">
              <svg
                viewBox="0 0 360 432"
                fill="none"
                role="img"
                aria-label="Animated Filipino Christmas Pamasko ampao envelope with antique gold capiz star seal and peeking peso bill"
                className="h-auto w-full drop-shadow-[0_20px_38px_rgba(0,0,0,0.34)]"
              >
                <defs>
                  {/* Deep crimson woven envelope body gradient */}
                  <linearGradient id="ampao-body-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#B91C1C" />
                    <stop offset="48%" stopColor="#991B1B" />
                    <stop offset="100%" stopColor="#6D1022" />
                  </linearGradient>

                  {/* Folded flap crimson gradient */}
                  <linearGradient id="ampao-flap-grad" x1="50%" y1="0%" x2="50%" y2="100%">
                    <stop offset="0%" stopColor="#9F1239" />
                    <stop offset="100%" stopColor="#7A0F2C" />
                  </linearGradient>

                  {/* Antique gold foil gradient */}
                  <linearGradient id="gold-foil" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#FEF3C7" />
                    <stop offset="35%" stopColor="#FACC15" />
                    <stop offset="70%" stopColor="#D4A017" />
                    <stop offset="100%" stopColor="#9A6B0A" />
                  </linearGradient>

                  {/* Stylized peso bill corner gradient */}
                  <linearGradient id="peso-bill-grad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#A7F3D0" />
                    <stop offset="45%" stopColor="#0F766E" />
                    <stop offset="100%" stopColor="#065F46" />
                  </linearGradient>

                  {/* Subtle diagonal gold foil shimmer sheen */}
                  <linearGradient id="foil-sheen" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0" />
                    <stop offset="50%" stopColor="#FEF9C3" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#FEF3C7" stopOpacity="0" />
                  </linearGradient>

                  {/* Subtle woven banig / linen cross-hatch texture */}
                  <pattern
                    id="woven-linen"
                    width="12"
                    height="12"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M0 6L6 0L12 6L6 12Z"
                      fill="none"
                      stroke="#FDE68A"
                      strokeWidth="0.45"
                      strokeOpacity="0.11"
                    />
                  </pattern>

                  {/* Solihiya / banig diamond trim border pattern */}
                  <pattern
                    id="banig-trim"
                    width="16"
                    height="16"
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d="M8 1L15 8L8 15L1 8Z"
                      fill="none"
                      stroke="#EAB308"
                      strokeWidth="0.9"
                      strokeOpacity="0.55"
                    />
                    <circle cx="8" cy="8" r="1.2" fill="#FEF3C7" fillOpacity="0.5" />
                  </pattern>

                  {/* Clip path strictly inside the envelope silhouette for the shimmer sweep */}
                  <clipPath id="ampao-body-clip">
                    <rect x="48" y="96" width="264" height="304" rx="20" />
                  </clipPath>
                </defs>

                {/* Stylized Philippine Peso Bill Corner Peeking from Top Edge */}
                <g transform="rotate(-7.5 180 120)">
                  <rect
                    x="104"
                    y="32"
                    width="178"
                    height="108"
                    rx="10"
                    fill="url(#peso-bill-grad)"
                    stroke="#FDE68A"
                    strokeWidth="2"
                  />
                  {/* Inner bill border & guilloché arc */}
                  <rect
                    x="113"
                    y="41"
                    width="160"
                    height="90"
                    rx="6"
                    fill="none"
                    stroke="#ECFDF5"
                    strokeWidth="1"
                    strokeOpacity="0.55"
                    strokeDasharray="4 3"
                  />
                  <circle
                    cx="154"
                    cy="76"
                    r="26"
                    fill="#ECFDF5"
                    fillOpacity="0.12"
                    stroke="#FDE68A"
                    strokeWidth="1"
                    strokeOpacity="0.45"
                  />
                  {/* Clean crisp peso emblem */}
                  <text
                    x="140"
                    y="80"
                    fill="#FEF3C7"
                    fontFamily="Fredoka, DM Sans, sans-serif"
                    fontSize="28"
                    fontWeight="700"
                    letterSpacing="-0.5"
                  >
                    ₱
                  </text>
                  <text
                    x="198"
                    y="72"
                    fill="#ECFDF5"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="16"
                    fontWeight="600"
                    letterSpacing="0.5"
                    opacity="0.92"
                  >
                    100
                  </text>
                  <line
                    x1="196"
                    y1="81"
                    x2="254"
                    y2="81"
                    stroke="#FDE68A"
                    strokeWidth="1.2"
                    strokeOpacity="0.5"
                  />
                </g>

                {/* Slight back pocket lip behind flap for depth */}
                <rect
                  x="48"
                  y="94"
                  width="264"
                  height="304"
                  rx="20"
                  fill="#5B0C1C"
                />

                {/* Main Envelope Front Body */}
                <rect
                  x="48"
                  y="96"
                  width="264"
                  height="304"
                  rx="20"
                  fill="url(#ampao-body-grad)"
                  stroke="url(#gold-foil)"
                  strokeWidth="2.5"
                />

                {/* Woven linen / capiz texture across envelope body */}
                <rect
                  x="48"
                  y="96"
                  width="264"
                  height="304"
                  rx="20"
                  fill="url(#woven-linen)"
                />

                {/* Subtle Solihiya / Banig Diamond Border Frame */}
                <rect
                  x="62"
                  y="110"
                  width="236"
                  height="276"
                  rx="13"
                  fill="none"
                  stroke="url(#banig-trim)"
                  strokeWidth="9"
                />
                <rect
                  x="70"
                  y="118"
                  width="220"
                  height="260"
                  rx="9"
                  fill="none"
                  stroke="url(#gold-foil)"
                  strokeWidth="1.2"
                  strokeOpacity="0.72"
                />

                {/* Subtle Capiz-Diamond Center Backdrop Watermark */}
                <path
                  d="M180 232L232 284L180 336L128 284Z"
                  fill="#FDE68A"
                  fillOpacity="0.06"
                  stroke="#EAB308"
                  strokeWidth="0.9"
                  strokeOpacity="0.28"
                />

                {/* Delicate Poinsettia / Sampaguita Corner Flourishes */}
                {/* Bottom-Left Sampaguita Cluster */}
                <g transform="translate(88 358)">
                  <path d="M0 0C-10 -6 -10 -18 0 -14C10 -18 10 -6 0 0Z" fill="#FFF8E7" fillOpacity="0.9" />
                  <path d="M0 0C10 -6 20 0 12 8C20 14 8 18 0 0Z" fill="#FEF3C7" fillOpacity="0.82" />
                  <path d="M0 0C-10 -6 -20 0 -12 8C-20 14 -8 18 0 0Z" fill="#FEF3C7" fillOpacity="0.82" />
                  <circle cx="0" cy="0" r="3" fill="#EAB308" />
                </g>

                {/* Bottom-Right Sampaguita Cluster */}
                <g transform="translate(272 358)">
                  <path d="M0 0C-10 -6 -10 -18 0 -14C10 -18 10 -6 0 0Z" fill="#FFF8E7" fillOpacity="0.9" />
                  <path d="M0 0C10 -6 20 0 12 8C20 14 8 18 0 0Z" fill="#FEF3C7" fillOpacity="0.82" />
                  <path d="M0 0C-10 -6 -20 0 -12 8C-20 14 -8 18 0 0Z" fill="#FEF3C7" fillOpacity="0.82" />
                  <circle cx="0" cy="0" r="3" fill="#EAB308" />
                </g>

                {/* Crisp Side & Bottom Fold Seams */}
                <path
                  d="M54 388L142 292M306 388L218 292"
                  stroke="#FDE68A"
                  strokeWidth="0.9"
                  strokeOpacity="0.22"
                />

                {/* Soft Flap Cast Shadow */}
                <path
                  d="M52 108L180 226L308 108Z"
                  fill="#2C060D"
                  fillOpacity="0.34"
                  transform="translate(0 7)"
                />

                {/* Folded Triangular Envelope Flap */}
                <path
                  d="M50 112Q52 98 68 98L292 98Q308 98 310 112L180 224Z"
                  fill="url(#ampao-flap-grad)"
                  stroke="url(#gold-foil)"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                />
                <path
                  d="M66 108L294 108L180 208Z"
                  fill="none"
                  stroke="#FDE68A"
                  strokeWidth="1"
                  strokeOpacity="0.45"
                  strokeLinejoin="round"
                />

                {/* Tiny poinsettia leaf accents tucking beside top flap corners */}
                <g transform="translate(86 126)" opacity="0.88">
                  <path d="M0 0C-4 -9 5 -11 7 -2C14 -4 14 6 4 6Z" fill="#14532D" />
                  <circle cx="2" cy="1" r="2.2" fill="#EAB308" />
                </g>
                <g transform="translate(274 126) scale(-1 1)" opacity="0.88">
                  <path d="M0 0C-4 -9 5 -11 7 -2C14 -4 14 6 4 6Z" fill="#14532D" />
                  <circle cx="2" cy="1" r="2.2" fill="#EAB308" />
                </g>

                {/* Antique Gold Foil Capiz Star Seal */}
                <g transform="translate(180 222)">
                  {/* Soft seal shadow */}
                  <circle cx="0" cy="4" r="38" fill="#2C060D" fillOpacity="0.4" />
                  {/* Scalloped outer rim */}
                  <circle
                    cx="0"
                    cy="0"
                    r="38"
                    fill="url(#gold-foil)"
                    stroke="#FFFBEB"
                    strokeWidth="1.5"
                    strokeOpacity="0.85"
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r="31"
                    fill="#92400E"
                    fillOpacity="0.22"
                    stroke="#FEF3C7"
                    strokeWidth="1"
                    strokeDasharray="3 3"
                  />
                  {/* Geometric 8-point Capiz Star Emblem */}
                  <polygon
                    points="0,-24 6.5,-8.5 22,-9 10,2 16,18 0,10 -16,18 -10,2 -22,-9 -6.5,-8.5"
                    fill="#FFFDF5"
                    stroke="#B45309"
                    strokeWidth="1"
                    strokeLinejoin="round"
                  />
                  <polygon
                    points="0,-24 6.5,-8.5 0,0"
                    fill="#FDE68A"
                  />
                  <polygon
                    points="22,-9 10,2 0,0"
                    fill="#FACC15"
                  />
                  <polygon
                    points="16,18 0,10 0,0"
                    fill="#FDE68A"
                  />
                  <polygon
                    points="-16,18 -10,2 0,0"
                    fill="#FACC15"
                  />
                  <polygon
                    points="-22,-9 -6.5,-8.5 0,0"
                    fill="#FDE68A"
                  />
                  <circle cx="0" cy="0" r="5" fill="#FFFDF5" stroke="#B45309" strokeWidth="1" />
                </g>

                {/* Festive "Pamasko" Stamp Motif */}
                <g transform="translate(180 326)">
                  <rect
                    x="-70"
                    y="-22"
                    width="140"
                    height="44"
                    rx="22"
                    fill="#6D1022"
                    fillOpacity="0.55"
                    stroke="url(#gold-foil)"
                    strokeWidth="1.5"
                  />
                  <rect
                    x="-64"
                    y="-16"
                    width="128"
                    height="32"
                    rx="16"
                    fill="none"
                    stroke="#FEF3C7"
                    strokeWidth="0.7"
                    strokeOpacity="0.45"
                    strokeDasharray="2.5 2.5"
                  />
                  <circle cx="-48" cy="0" r="2.2" fill="#FDE68A" />
                  <circle cx="48" cy="0" r="2.2" fill="#FDE68A" />
                  <text
                    x="0"
                    y="6"
                    textAnchor="middle"
                    fill="#FEF3C7"
                    fontFamily="Fredoka, DM Sans, sans-serif"
                    fontSize="18"
                    fontWeight="600"
                    letterSpacing="1.8"
                  >
                    Pamasko
                  </text>
                </g>

                {/* Soft Diagonal Gold Foil Shimmer Sweep (clipped to envelope) */}
                <g clipPath="url(#ampao-body-clip)" className="pointer-events-none">
                  <rect
                    x="0"
                    y="60"
                    width="88"
                    height="390"
                    fill="url(#foil-sheen)"
                    className="animate-foil-shimmer"
                  />
                </g>
              </svg>
            </div>
          </div>
        </div>

        {/* Left Side Hero Headline & Actions */}
        <div className="order-2 md:order-1 md:col-span-7">
          <h1 className="font-hero text-4xl font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl md:text-6xl lg:text-7xl">
            Count your pamasko bills.
            <br />
            <span className="text-accent">Skip the bank panic.</span>
          </h1>

          <p className="mt-4 max-w-md text-base leading-relaxed text-ink-muted sm:mt-5 sm:text-lg">
            Turn your Christmas cash gift list into exact per-envelope bill
            counts and a bank-ready withdrawal slip.
          </p>

          <div className="mt-6 flex flex-col items-start gap-3.5 sm:mt-7 sm:gap-4">
            <div className="flex w-full flex-col items-stretch gap-3 sm:w-auto sm:flex-row sm:items-center">
              <button
                type="button"
                onClick={onStartPlanning}
                className="btn-3d-cta inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full bg-cta px-7 py-3 text-base font-bold text-cta-ink hover:bg-cta-hover whitespace-nowrap"
              >
                Start planning
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenBackup}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-hairline-strong bg-sheet/80 px-6 py-3 text-sm font-semibold text-ink backdrop-blur-sm transition-colors hover:border-accent hover:text-accent whitespace-nowrap"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                Restore JSON
              </button>
            </div>

            {/* Single quiet horizontal row of unboxed icon links */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-ink-muted">
              {hasSavedList && (
                <button
                  type="button"
                  onClick={onContinueSaved}
                  className="inline-flex min-h-[36px] items-center gap-1 transition-colors hover:text-accent hover:underline underline-offset-4 whitespace-nowrap"
                >
                  Continue saved list
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                onClick={onTrySample}
                className="inline-flex min-h-[36px] items-center gap-1.5 transition-colors hover:text-accent hover:underline underline-offset-4 whitespace-nowrap"
              >
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Try sample
              </button>

              <button
                type="button"
                onClick={onToggleTheme}
                aria-label={
                  isDark ? 'Switch to Day light mode' : 'Switch to Night dark mode'
                }
                className="inline-flex min-h-[36px] items-center gap-1.5 transition-colors hover:text-accent hover:underline underline-offset-4 whitespace-nowrap"
              >
                {isDark ? (
                  <>
                    <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                    Day
                  </>
                ) : (
                  <>
                    <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                    Night
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* Compact How It Works Strip (calm, below the fold) */}
      <section
        aria-labelledby="how-it-works-heading"
        className="relative z-10 border-t border-hairline/70 print-hidden"
      >
        <div className="mx-auto w-full max-w-6xl px-5 py-6 sm:px-8">
          <p
            id="how-it-works-heading"
            className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-subtle"
          >
            How it works
          </p>
          <ol className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
            <li className="flex items-start gap-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-xs font-semibold text-accent tabular-nums">
                1
              </span>
              <p className="pt-0.5 text-sm leading-snug text-ink-muted">
                <strong className="font-semibold text-ink">Add names</strong> &amp; peso amounts
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-xs font-semibold text-accent tabular-nums">
                2
              </span>
              <p className="pt-0.5 text-sm leading-snug text-ink-muted">
                <strong className="font-semibold text-ink">Optional:</strong> lock preferred bills per group
              </p>
            </li>
            <li className="flex items-start gap-3">
              <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-soft font-mono text-xs font-semibold text-accent tabular-nums">
                3
              </span>
              <p className="pt-0.5 text-sm leading-snug text-ink-muted">
                <strong className="font-semibold text-ink">Check off ampao</strong> &amp; bring your bank withdrawal slip
              </p>
            </li>
          </ol>
        </div>
      </section>

      {/* Minimal Quiet Homepage Footer */}
      <footer className="relative z-10 border-t border-hairline/70 print-hidden">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2.5 px-5 py-4 text-center text-xs text-ink-muted sm:flex-row sm:px-8 sm:text-left">
          <p>100% client-side · Saved privately on your device.</p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <span>
              Made by{' '}
              <a
                href="https://github.com/itsyaboiiitan"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-ink underline decoration-hairline-strong underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
              >
                Ethan Oliver Peralta
              </a>
            </span>

            <span className="text-hairline-strong" aria-hidden="true">
              ·
            </span>

            <div className="flex items-center gap-2.5">
              <a
                href="https://github.com/itsyaboiiitan"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ethan Oliver Peralta on GitHub"
                title="GitHub"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sheet/80 hover:text-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
              </a>

              {/* Placeholder LinkedIn URL — swap with your profile URL */}
              <a
                href="https://www.linkedin.com/in/ethan-oliver-peralta"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Ethan Oliver Peralta on LinkedIn"
                title="LinkedIn"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-ink-muted transition-colors hover:bg-sheet/80 hover:text-ink"
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
