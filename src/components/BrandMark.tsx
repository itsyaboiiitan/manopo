import React from 'react';

interface BrandMarkProps {
  className?: string;
}

/** Matching mini crimson ampao emblem with antique gold capiz star seal for ManoPo. */
export const BrandMark: React.FC<BrandMarkProps> = ({ className = 'h-7 w-7' }) => {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Subtle peeking peso bill corner */}
      <rect
        x="15"
        y="3.5"
        width="15"
        height="10"
        rx="1.8"
        transform="rotate(-9 15 3.5)"
        fill="#0F766E"
        stroke="#FDE68A"
        strokeWidth="0.9"
      />
      {/* Deep crimson ampao envelope body */}
      <rect
        x="7"
        y="8"
        width="26"
        height="28"
        rx="4"
        fill="#9F1239"
        stroke="#EAB308"
        strokeWidth="1.4"
      />
      {/* Inner gold hairline trim */}
      <rect
        x="10"
        y="11"
        width="20"
        height="22"
        rx="2"
        stroke="#FDE68A"
        strokeWidth="0.7"
        strokeOpacity="0.65"
      />
      {/* Folded triangular flap */}
      <path
        d="M8.5 9.5L20 20.5L31.5 9.5"
        fill="#881337"
        stroke="#EAB308"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      {/* Antique gold capiz star seal */}
      <circle
        cx="20"
        cy="20.5"
        r="5.2"
        fill="#EAB308"
        stroke="#FEF3C7"
        strokeWidth="0.8"
      />
      <polygon
        points="20,16.7 21.1,19.4 23.8,20.5 21.1,21.6 20,24.3 18.9,21.6 16.2,20.5 18.9,19.4"
        fill="#FFF8E7"
      />
    </svg>
  );
};
