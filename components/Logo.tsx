import React from 'react';

export const Logo: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <svg
      viewBox="0 0 200 130"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="My Hockey Stats Logo"
    >
      <defs>
        <linearGradient id="stickGradient" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" style={{ stopColor: '#e0e1dd', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#a9b4c2', stopOpacity: 1 }} />
        </linearGradient>
      </defs>

      {/* Shield Background */}
      <path
        d="M 20 10 L 100 0 L 180 10 L 190 85 L 100 130 L 10 85 Z"
        fill="#1b263b" // oxford-blue
        stroke="#415a77" // steel-blue
        strokeWidth="3"
      />
      
      {/* Inner Shield Accent */}
       <path
        d="M 30 15 L 100 6 L 170 15 L 180 80 L 100 120 L 20 80 Z"
        fill="none"
        stroke="#778da9" // silver-lake
        strokeWidth="1.5"
      />

      {/* Crossed Hockey Sticks */}
      <g transform="translate(100, 60) scale(1.2)">
        {/* Stick 1 */}
        <path
          d="M -45 -25 L 15 15 L 20 10 C 25 -10 10 -30 -5 -35 Z"
          fill="url(#stickGradient)"
          transform="rotate(-45)"
          stroke="#0d1b2a"
          strokeWidth="1"
        />
        {/* Stick 2 */}
        <path
          d="M -45 -25 L 15 15 L 20 10 C 25 -10 10 -30 -5 -35 Z"
          fill="url(#stickGradient)"
          transform="rotate(45) scale(-1, 1)"
          stroke="#0d1b2a"
          strokeWidth="1"
        />
      </g>

      {/* Puck */}
      <g>
        <circle cx="100" cy="60" r="22" fill="#0d1b2a" />
        <circle cx="100" cy="60" r="21" fill="#1b263b" stroke="#415a77" strokeWidth="1" />
        <path
            d="M 85 50 A 20 20 0 0 1 115 50"
            stroke="#e0e1dd"
            strokeWidth="1.5"
            fill="none"
            opacity="0.5"
        />
      </g>
      
      {/* Text */}
      <text
        x="100"
        y="110"
        fontFamily="Inter, sans-serif"
        fontSize="17"
        fontWeight="700"
        textAnchor="middle"
        fill="#e0e1dd" /* platinum */
        letterSpacing="1.5"
      >
        MY HOCKEY STATS
      </text>
    </svg>
  );
};
