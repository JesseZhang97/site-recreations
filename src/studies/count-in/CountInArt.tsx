import type { ReactElement } from "react"

export function Sleeve(): ReactElement {
  return (
    <svg
      className="cin-sleeve"
      viewBox="0 0 800 800"
      role="img"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="cin-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#dce3ea" />
          <stop offset="0.45" stopColor="#9aa7b4" />
          <stop offset="1" stopColor="#e4d7bc" />
        </linearGradient>
        <linearGradient id="cin-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1816" />
          <stop offset="1" stopColor="#0b0a09" />
        </linearGradient>
        <linearGradient id="cin-spill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f7f1e4" stopOpacity="0.88" />
          <stop offset="0.55" stopColor="#f7f1e4" stopOpacity="0.28" />
          <stop offset="1" stopColor="#f7f1e4" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="cin-vignette" cx="50%" cy="48%" r="62%">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.62" />
        </radialGradient>
        <filter id="cin-grain" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.85"
            numOctaves="2"
            seed="7"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.28" />
          </feComponentTransfer>
          <feBlend in2="SourceGraphic" mode="overlay" />
        </filter>
        <clipPath id="cin-window">
          <rect x="292" y="248" width="216" height="300" rx="2" />
        </clipPath>
        <path id="cin-arc" d="M 90 228 Q 400 58 710 228" fill="none" />
      </defs>

      <rect width="800" height="800" fill="#141210" />
      <rect x="0" y="0" width="800" height="536" fill="#1a1816" />
      <polygon points="0,536 800,536 800,800 0,800" fill="url(#cin-floor)" />

      {/* Receding floor boards */}
      {[-220, -150, -80, -20, 30, 80, 150, 220, 300].map((x, i) => (
        <polygon
          key={i}
          points={`${400 + x * 0.18},536 ${400 + x},800 ${400 + x + 8},800 ${400 + x * 0.18 + 2},536`}
          fill="#000"
          opacity={0.22}
        />
      ))}

      {/* Rear wall panel around the window */}
      <rect x="220" y="210" width="360" height="340" fill="#1e1b18" />
      <rect x="236" y="226" width="328" height="312" fill="#0d0c0b" />

      {/* Window and fen beyond — a casement, not a doorway */}
      <g clipPath="url(#cin-window)">
        <rect x="292" y="248" width="216" height="300" fill="url(#cin-sky)" />
        <ellipse cx="400" cy="430" rx="180" ry="34" fill="#efe4c8" opacity="0.7" />
        <path
          d="M292 428 C 330 404, 360 450, 400 414 C 438 386, 470 448, 508 416 L 508 548 L 292 548 Z"
          fill="#6f7a6c"
        />
        <path
          d="M310 456 C 338 428, 356 474, 382 440 C 404 416, 424 470, 452 436 L 452 548 L 310 548 Z"
          fill="#4a5348"
        />
        {[320, 348, 372, 400, 428, 456, 484].map((x, i) => (
          <path
            key={i}
            d={`M${x} 520 C ${x - 8} 470, ${x + 10} 430, ${x + 2} 390`}
            stroke="#2a3128"
            strokeWidth="4"
            fill="none"
          />
        ))}
      </g>
      <rect x="292" y="248" width="216" height="300" fill="none" stroke="#2a2622" strokeWidth="12" />
      <rect x="360" y="248" width="6" height="300" fill="#2a2622" />
      <rect x="434" y="248" width="6" height="300" fill="#2a2622" />
      <rect x="292" y="348" width="216" height="7" fill="#2a2622" />
      <rect x="292" y="448" width="216" height="6" fill="#2a2622" />
      <rect x="280" y="540" width="240" height="16" fill="#1c1916" />
      <rect x="286" y="538" width="228" height="5" fill="#3a3530" />
      <rect x="300" y="256" width="200" height="10" fill="#efe8d6" opacity="0.28" />

      {/* Light spill on the floor */}
      <polygon
        points="300,548 500,548 620,800 180,800"
        fill="url(#cin-spill)"
      />
      <ellipse cx="400" cy="620" rx="86" ry="20" fill="#fff8e8" opacity="0.22" />

      {/* Wooden chair, left, rim-lit — no figure */}
      <g transform="translate(168 552)" fill="#221e1a" stroke="#8a7f70" strokeWidth="2.4">
        <rect x="18" y="8" width="62" height="9" rx="1" />
        <rect x="22" y="-58" width="54" height="66" rx="2" fill="#1a1714" />
        <rect x="22" y="-58" width="54" height="9" />
        <rect x="20" y="16" width="7" height="70" />
        <rect x="68" y="16" width="7" height="70" />
        <rect x="20" y="-58" width="7" height="66" />
        <rect x="68" y="-58" width="7" height="66" />
      </g>

      {/* Small speaker on the right of the spill */}
      <g transform="translate(536 620)">
        <rect x="0" y="0" width="54" height="68" rx="3" fill="#1a1714" stroke="#8a7f70" strokeWidth="2" />
        <circle cx="27" cy="28" r="15" fill="#0c0b0a" stroke="#c8bfb0" strokeWidth="2" />
        <circle cx="27" cy="28" r="5" fill="#3a3530" />
        <rect x="12" y="52" width="30" height="7" rx="1" fill="#3a3530" />
      </g>

      <rect width="800" height="800" fill="url(#cin-vignette)" />
      <rect width="800" height="800" filter="url(#cin-grain)" opacity="0.55" />

      <text
        fill="#f4f1ea"
        fontFamily="Archivo Black, Arial Black, sans-serif"
        fontSize="86"
        letterSpacing="8"
      >
        <textPath href="#cin-arc" startOffset="50%" textAnchor="middle">
          COUNT IN
        </textPath>
      </text>
      <text
        x="400"
        y="748"
        fill="#f0eadc"
        fontFamily="IBM Plex Mono, ui-monospace, monospace"
        fontSize="28"
        letterSpacing="10"
        textAnchor="middle"
        stroke="#0c0b0a"
        strokeWidth="6"
        paintOrder="stroke"
      >
        HALL TONE
      </text>
    </svg>
  )
}
