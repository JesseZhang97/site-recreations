import type { ReactElement } from "react"

function Confetti({ id, fill }: { id: string; fill: string }) {
  return (
    <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
      <rect width="18" height="18" fill={fill} />
      <rect x="2" y="3" width="5" height="1.6" fill="#111" transform="rotate(28 4.5 3.8)" />
      <rect x="10" y="8" width="4.5" height="1.5" fill="#111" transform="rotate(-32 12 8.7)" />
      <rect x="4" y="13" width="3.8" height="1.4" fill="#111" transform="rotate(12 6 13.7)" />
      <rect x="12" y="1" width="3.2" height="1.3" fill="#111" transform="rotate(50 13.6 1.6)" />
    </pattern>
  )
}

export function StickerField() {
  return (
    <svg className="cc-stickers" viewBox="0 0 1440 900" aria-hidden="true">
      <defs>
        <Confetti id="cc-pink-confetti" fill="#f4a8c8" />
        <Confetti id="cc-orange-confetti" fill="#f08a32" />
        <Confetti id="cc-blue-confetti" fill="#6aa7d8" />
      </defs>
      <g className="cc-float is-slow">
        <g transform="translate(150 190) rotate(-36)">
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="38" strokeLinecap="butt" transform="translate(7 9)" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="url(#cc-pink-confetti)" strokeWidth="32" strokeLinecap="butt" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="butt" />
        </g>
      </g>
      <g className="cc-float is-mid">
        <g transform="translate(1120 210)">
          <circle cx="54" cy="62" r="48" fill="#111" />
          <circle cx="48" cy="48" r="48" fill="url(#cc-orange-confetti)" stroke="#111" strokeWidth="7" />
        </g>
      </g>
      <g className="cc-float is-slow">
        <g transform="translate(1180 620) rotate(18)">
          <path d="M20 8a92 92 0 1 0 0 16" fill="none" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="38" strokeLinecap="butt" transform="translate(8 10)" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="url(#cc-blue-confetti)" strokeWidth="32" strokeLinecap="butt" />
          <path d="M110 20a86 86 0 1 1-86 86" fill="none" stroke="#111" strokeWidth="7" strokeLinecap="butt" />
        </g>
      </g>
      <g className="cc-float">
        <g transform="translate(90 620)">
          <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#111" transform="translate(8 10)" />
          <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#efe44a" stroke="#111" strokeWidth="6" strokeLinejoin="round" />
        </g>
      </g>
      <g className="cc-float is-mid">
        <g transform="translate(1288 -20) rotate(16)">
          <path d="M70 8 132 116H8Z" fill="#111" transform="translate(6 8)" />
          <path d="M70 8 132 116H8Z" fill="#1f6a5a" stroke="#111" strokeWidth="7" strokeLinejoin="round" />
        </g>
      </g>
    </svg>
  )
}

export function PosterArt() {
  return (
    <svg className="cc-poster-art" viewBox="0 0 300 400" aria-hidden="true">
      <defs>
        <filter id="cc-grain" x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" result="n" />
          <feColorMatrix in="n" type="saturate" values="0" result="g" />
          <feComponentTransfer in="g" result="a">
            <feFuncA type="table" tableValues="0 0.35" />
          </feComponentTransfer>
          <feBlend in="SourceGraphic" in2="a" mode="multiply" />
        </filter>
        <radialGradient id="cc-bokeh" cx="78%" cy="22%" r="45%">
          <stop offset="0%" stopColor="#efe44a" />
          <stop offset="35%" stopColor="#c45a3a" />
          <stop offset="100%" stopColor="#6a2a22" />
        </radialGradient>
      </defs>
      <rect width="300" height="400" fill="#9a3a28" />
      <rect width="300" height="400" fill="url(#cc-bokeh)" opacity="0.55" />
      <g filter="url(#cc-grain)">
        <rect y="150" width="300" height="250" fill="#b44a32" />
      </g>
      <rect x="0" y="268" width="300" height="8" fill="#f3e6c8" />
      <rect x="0" y="322" width="300" height="8" fill="#f3e6c8" />
      <circle cx="232" cy="86" r="42" fill="#111" />
      <circle cx="232" cy="86" r="34" fill="none" stroke="#efe44a" strokeWidth="7" />
      <circle cx="232" cy="86" r="4" fill="#efe44a" />
      <path d="M232 86V58" stroke="#efe44a" strokeWidth="3" strokeLinecap="round" />
      <path d="M232 86 252 96" stroke="#111" strokeWidth="3" strokeLinecap="round" />
      <g fill="#c48a62">
        <path d="M-10 400c30-90 54-150 86-170 18-10 34-4 40 18 8 28-6 70-2 110 4 28 18 42 40 42H-10Z" />
        <path d="M310 400c-28-86-50-148-84-168-20-12-36-4-42 16-8 30 4 72 0 112-4 30-16 44-40 44H310Z" />
      </g>
      <g fill="#b47a54">
        <path d="M52 248c18-8 40-6 52 10 8 12 4 24-8 30-18 8-40 0-52-14-8-12-4-22 8-26Z" />
        <path d="M248 250c-18-8-40-4-52 12-8 12-2 24 10 30 18 8 40-2 52-16 8-12 2-22-10-26Z" />
      </g>
      <g fill="#a86e4c">
        <path d="M70 262c8 10 10 28 2 40-6 8-16 10-22 4-8-10-8-26-2-36 4-8 14-12 22-8Z" />
        <path d="M94 270c8 8 12 24 6 36-6 8-16 10-22 2-8-10-8-24-2-34 4-8 12-10 18-4Z" />
        <path d="M116 278c6 10 6 26-2 36-6 8-16 8-22 0-6-10-4-24 2-34 6-8 16-10 22-2Z" />
        <path d="M206 270c-8 8-12 24-6 36 6 8 16 10 22 2 8-10 8-24 2-34-4-8-12-10-18-4Z" />
        <path d="M230 262c-8 10-10 28-2 40 6 8 16 10 22 4 8-10 8-26 2-36-4-8-14-12-22-8Z" />
        <path d="M184 278c-6 10-6 26 2 36 6 8 16 8 22 0 6-10 4-24-2-34-6-8-16-10-22-2Z" />
      </g>
      <rect x="118" y="300" width="64" height="28" rx="3" fill="#1a1a1a" />
      <rect x="118" y="300" width="8" height="28" fill="#efe44a" />
      <rect x="174" y="300" width="8" height="28" fill="#efe44a" />
      <g transform="translate(150 200)">
        <path d="M-86 18 86 18 8-78Z" fill="#111" transform="translate(5 7)" />
        <path d="M-86 18 86 18 8-78Z" fill="#3a6a78" stroke="#111" strokeWidth="5" strokeLinejoin="round" />
        <path d="M-86 18 86 18 8-78Z" fill="#5a2a6a" opacity="0.45" />
        <text
          x="0"
          y="-18"
          textAnchor="middle"
          fill="#f7f1e8"
          fontFamily="Bricolage Grotesque, Arial, sans-serif"
          fontStyle="italic"
          fontWeight="800"
          fontSize="36"
          transform="rotate(-8)"
        >
          Cinder
        </text>
        <text
          x="10"
          y="10"
          textAnchor="middle"
          fill="#ff6a2a"
          fontFamily="Archivo Black, Arial Black, sans-serif"
          fontSize="42"
          letterSpacing="-2"
          transform="rotate(-6)"
        >
          CLUB
        </text>
      </g>
    </svg>
  )
}

export function RunnerBleed(): ReactElement {
  return (
    <svg className="cc-runner-art" viewBox="0 0 1440 700" aria-hidden="true">
      <rect width="1440" height="700" fill="#d7e6f0" />
      <path fill="#c48a62" d="M210 0 360 210 520 230 300 0Z" />
      <path fill="#c48a62" d="M1230 0 1080 210 920 230 1140 0Z" />
      <path fill="#8a3a32" d="M500 700V250c0-20 40-36 220-36s220 16 220 36v450Z" />
      <path fill="#7a322c" d="M500 700V250c0-20 40-36 220-36 20 0 40 2 58 6V700Z" />
      <path fill="#8a3a32" d="M520 230 280 20 190 0 400 0 640 240 520 250Z" />
      <path fill="#8a3a32" d="M920 230 1160 20 1250 0 1040 0 800 240 920 250Z" />
      <path fill="#7a322c" d="M520 230 280 20 230 6 400 0 580 236Z" />
      <path fill="#f3efe6" d="M250 8 210 0 270 70 310 48Z" />
      <path fill="#f3efe6" d="M1190 8 1230 0 1170 70 1130 48Z" />
      <path fill="#f3efe6" d="M640 200c26 32 54 44 80 44s54-12 80-44c-22-18-50-26-80-26s-58 8-80 26Z" />
      <path fill="#c48a62" d="M690 186c10-12 22-18 30-18s20 6 30 18c-10 6-20 10-30 10s-20-4-30-10Z" />
      <circle cx="800" cy="290" r="9" fill="#efe44a" />
      <path fill="#3a2418" d="M662 0c4 60 0 130-8 230 10 4 22 6 30 2 6-80 8-150 4-232Z" />
      <path fill="#3a2418" d="M778 0c-4 60 0 130 8 230-10 4-22 6-30 2-6-80-8-150-4-232Z" />
      <g fill="#4a2e1c">
        <ellipse cx="656" cy="50" rx="15" ry="22" />
        <ellipse cx="652" cy="96" rx="14" ry="20" />
        <ellipse cx="648" cy="140" rx="14" ry="18" />
        <ellipse cx="644" cy="182" rx="13" ry="16" />
        <ellipse cx="784" cy="50" rx="15" ry="22" />
        <ellipse cx="788" cy="96" rx="14" ry="20" />
        <ellipse cx="792" cy="140" rx="14" ry="18" />
        <ellipse cx="796" cy="182" rx="13" ry="16" />
      </g>
    </svg>
  )
}

export function DecadeDeck(): ReactElement {
  return (
    <svg className="cc-deck-art" viewBox="0 0 420 340" aria-hidden="true">
      <defs>
        <pattern id="cc-grid" width="28" height="28" patternUnits="userSpaceOnUse">
          <path d="M28 0H0V28" fill="none" stroke="#111" strokeWidth="1.2" opacity="0.25" />
        </pattern>
        <Confetti id="cc-deck-confetti" fill="#d45a7a" />
      </defs>
      <rect x="180" y="0" width="240" height="220" fill="url(#cc-grid)" transform="rotate(18 300 110)" />
      <g transform="translate(40 70) rotate(-18)">
        <rect x="8" y="14" width="300" height="130" rx="16" fill="#111" />
        <rect x="0" y="0" width="300" height="130" rx="16" fill="#2f8a5a" stroke="#111" strokeWidth="6" />
        <rect x="18" y="16" width="160" height="98" rx="8" fill="#1c3a4a" stroke="#111" strokeWidth="4" />
        <rect x="28" y="26" width="140" height="54" rx="4" fill="url(#cc-deck-confetti)" stroke="#111" strokeWidth="3" />
        <circle cx="98" cy="92" r="10" fill="#efe44a" stroke="#111" strokeWidth="3" />
        <rect x="196" y="20" width="84" height="90" rx="8" fill="#efe44a" stroke="#111" strokeWidth="4" />
        <text x="238" y="76" textAnchor="middle" fontFamily="Archivo Black, Arial Black, sans-serif" fontSize="36" fill="#111">
          26
        </text>
        <path d="M150 -36 198 -36 162 20 204 20 116 96 150 28 114 28Z" fill="#111" transform="translate(200 -10) rotate(16)" />
        <path d="M150 -36 198 -36 162 20 204 20 116 96 150 28 114 28Z" fill="#efe44a" stroke="#111" strokeWidth="5" strokeLinejoin="round" transform="translate(192 -18) rotate(16)" />
      </g>
      <g transform="translate(150 150) rotate(-12)">
        <path d="M40 8h70c8 0 14 8 14 18v70c0 18-30 34-50 34s-50-16-50-34V26c0-10 6-18 16-18Z" fill="#111" transform="translate(4 6)" />
        <path d="M40 8h70c8 0 14 8 14 18v70c0 18-30 34-50 34s-50-16-50-34V26c0-10 6-18 16-18Z" fill="#ece7df" stroke="#111" strokeWidth="5" />
        <path d="M28 70h94" stroke="#111" strokeWidth="5" />
        <path d="M44 88c18 10 50 10 68 0" fill="none" stroke="#c45a3a" strokeWidth="6" strokeLinecap="round" />
        <rect x="8" y="-28" width="28" height="70" rx="6" fill="#f7f1e8" stroke="#111" strokeWidth="4" />
        <rect x="114" y="-28" width="28" height="70" rx="6" fill="#f7f1e8" stroke="#111" strokeWidth="4" />
        <text x="22" y="8" transform="rotate(-90 22 8)" fontFamily="Archivo Black, Arial Black, sans-serif" fontSize="11" fill="#111">
          CLUB
        </text>
        <text x="128" y="8" transform="rotate(-90 128 8)" fontFamily="Archivo Black, Arial Black, sans-serif" fontSize="11" fill="#111">
          CLUB
        </text>
      </g>
    </svg>
  )
}
