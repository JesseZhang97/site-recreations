export function Attendant() {
  return (
    <svg className="wren-attendant" viewBox="80 200 640 720" aria-hidden="true">
      <defs>
        <radialGradient id="wren-studio" cx="50%" cy="38%" r="70%">
          <stop offset="0%" stopColor="#d8d4ce" />
          <stop offset="70%" stopColor="#b7b3ad" />
          <stop offset="100%" stopColor="#9a9690" />
        </radialGradient>
        <linearGradient id="wren-skin" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#f0d4bc" />
          <stop offset="55%" stopColor="#e2c0a4" />
          <stop offset="100%" stopColor="#c9a086" />
        </linearGradient>
        <linearGradient id="wren-knit" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#5a6a52" />
          <stop offset="100%" stopColor="#3a4a38" />
        </linearGradient>
        <linearGradient id="wren-hair" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4a3428" />
          <stop offset="100%" stopColor="#2a1c16" />
        </linearGradient>
        <radialGradient id="wren-glow" cx="50%" cy="80%" r="60%">
          <stop offset="0%" stopColor="rgb(240 180 80 / 55%)" />
          <stop offset="100%" stopColor="rgb(240 180 80 / 0%)" />
        </radialGradient>
        <filter id="wren-soft" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation="1.2" />
        </filter>
      </defs>

      {/* lamp glow behind the figure */}
      <ellipse cx="620" cy="520" rx="160" ry="180" fill="url(#wren-glow)" />

      {/* desk */}
      <path d="M40 820h720l20 100H20Z" fill="#6a5140" />
      <path d="M40 820h720l8 18H32Z" fill="#8a6a52" />
      <path d="M120 808h90l8 12h-90Z" fill="#efe6d4" />
      <path d="M128 800h86l8 10h-86Z" fill="#f6f0e4" />

      {/* lamp */}
      <path d="M640 820V620" stroke="#3a3228" strokeWidth="8" strokeLinecap="round" />
      <path d="M640 624l-8-18" stroke="#5a4a38" strokeWidth="6" strokeLinecap="round" />
      <path d="M560 620c0-70 40-110 80-110s80 40 80 110Z" fill="#c45a32" />
      <path d="M572 620c8-56 36-88 68-88s60 32 68 88" fill="none" stroke="#a44628" strokeWidth="4" />
      <ellipse cx="640" cy="620" rx="80" ry="10" fill="#9a3e22" />
      <ellipse cx="640" cy="632" rx="36" ry="8" fill="rgb(255 210 140 / 55%)" />

      {/* torso / knit */}
      <path d="M170 900c20-200 80-300 230-320 150 16 220 120 240 320Z" fill="url(#wren-knit)" />
      <g opacity="0.28" stroke="#2a3a28" strokeWidth="3">
        <path d="M250 900C260 760 300 650 400 590" fill="none" />
        <path d="M310 900C318 770 350 660 400 595" fill="none" />
        <path d="M370 900C376 780 385 660 400 598" fill="none" />
        <path d="M430 900C424 780 415 660 400 598" fill="none" />
        <path d="M490 900C482 770 450 660 400 595" fill="none" />
        <path d="M550 900C540 760 500 650 400 590" fill="none" />
      </g>
      {/* crew neck */}
      <path d="M346 592c18 28 34 40 54 40s36-12 54-40c-20 14-36 20-54 20s-34-6-54-20Z" fill="#2e3a2c" />

      {/* neck and head */}
      <path d="M368 580c0 30 8 50 32 58 24-8 32-28 32-58" fill="url(#wren-skin)" />
      <ellipse cx="400" cy="430" rx="118" ry="142" fill="url(#wren-skin)" />
      {/* ear */}
      <ellipse cx="278" cy="450" rx="18" ry="26" fill="#d4b094" />
      <ellipse cx="522" cy="450" rx="18" ry="26" fill="#c9a086" />
      {/* nose and mouth */}
      <path d="M400 430c6 16 8 32 0 46" fill="none" stroke="#b88870" strokeWidth="3" strokeLinecap="round" />
      <path d="M398 476c8 4 16 4 22 0" fill="none" stroke="#a07060" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M372 520c12 16 44 16 56 0" fill="none" stroke="#a07060" strokeWidth="3" strokeLinecap="round" />
      {/* eyes */}
      <g className="wren-eyes">
        <ellipse cx="350" cy="420" rx="16" ry="10" fill="#f8eee6" />
        <ellipse cx="450" cy="420" rx="16" ry="10" fill="#f8eee6" />
        <circle cx="352" cy="421" r="7" fill="#2a2018" />
        <circle cx="448" cy="421" r="7" fill="#2a2018" />
        <circle cx="354" cy="418" r="2.2" fill="#f8eee6" />
        <circle cx="450" cy="418" r="2.2" fill="#f8eee6" />
      </g>
      <path d="M328 396c12-8 28-8 40 2" fill="none" stroke="#3a2a22" strokeWidth="4" strokeLinecap="round" />
      <path d="M432 398c12-8 28-8 40 0" fill="none" stroke="#3a2a22" strokeWidth="4" strokeLinecap="round" />

      {/* hair: short wavy cap, clear of the eyes */}
      <g fill="url(#wren-hair)">
        <path d="M278 430C270 300 330 250 400 248c74 0 132 52 126 182-18-40-40-70-70-70-20 0-28 16-36 16s-18-18-40-18c-36 0-70 36-102 72Z" />
        <path d="M286 360c-20 20-30 50-28 80 8-30 20-52 40-64Z" />
        <path d="M520 370c16 20 24 50 20 78-4-28-16-50-36-66Z" />
      </g>

      {/* wren on the left shoulder */}
      <g transform="translate(200 560)">
        <g className="wren-bird-hop">
        <ellipse cx="48" cy="28" rx="32" ry="18" fill="#5a3a28" />
        <ellipse cx="36" cy="24" rx="16" ry="12" fill="#7a4e34" />
        <path d="M76 28c16 2 28 10 36 8-10 8-24 10-36 8Z" fill="#3a2418" />
        <circle cx="22" cy="22" r="11" fill="#4a3022" />
        <circle cx="18" cy="20" r="1.6" fill="#f2e6d8" />
        <path d="M8 22l-10 2 10 3Z" fill="#d4a04a" />
        <path d="M44 16c0-16 8-24 8-24 6 10 6 20 2 28Z" fill="#6a4430" />
        <path d="M40 42 32 54M52 42 58 54" stroke="#3a2418" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  )
}
