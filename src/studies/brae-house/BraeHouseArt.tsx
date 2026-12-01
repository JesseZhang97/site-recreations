export function FigMark() {
  return (
    <svg className="bh-mark-art" viewBox="0 0 32 32" aria-hidden="true">
      <path
        d="M16 3c2 5 2 8 0 12-2-4-2-7 0-12Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M16 15c5-2 8-2 12 0-4 2-7 2-12 0Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 15c-5-2-8-2-12 0 4 2 7 2 12 0Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <path d="M16 15c2 5 2 8 0 12-2-4-2-7 0-12Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="16" cy="15" r="1.6" fill="currentColor" />
    </svg>
  )
}

function FigLeaf({ x, y, s = 1, rot = 0, fill = "#3d5c38" }: { x: number; y: number; s?: number; rot?: number; fill?: string }) {
  return (
    <path
      transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}
      fill={fill}
      d="M0-16C-7-8-14-4-12 6C-6 3-4 1 0 14C4 1 6 3 12 6C14-4 7-8 0-16Z"
    />
  )
}

function FigTree({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M52 230C54 170 50 120 56 70" fill="none" stroke="#3a3228" strokeWidth="7" strokeLinecap="round" />
      <path d="M56 120C36 96 22 92 8 102" fill="none" stroke="#3a3228" strokeWidth="4" strokeLinecap="round" />
      <path d="M56 96C74 78 96 72 114 86" fill="none" stroke="#3a3228" strokeWidth="4" strokeLinecap="round" />
      <path d="M54 78C44 58 40 46 46 30" fill="none" stroke="#3a3228" strokeWidth="3.4" strokeLinecap="round" />
      <FigLeaf x={48} y={36} s={1.15} rot={-18} fill="#2f4a2c" />
      <FigLeaf x={20} y={58} s={1.05} rot={-40} />
      <FigLeaf x={8} y={88} s={1} rot={-10} fill="#355232" />
      <FigLeaf x={36} y={72} s={1.2} rot={12} />
      <FigLeaf x={70} y={42} s={1.25} rot={16} fill="#355232" />
      <FigLeaf x={96} y={62} s={1.1} rot={36} />
      <FigLeaf x={88} y={88} s={1} rot={8} fill="#2f4a2c" />
      <FigLeaf x={62} y={78} s={1.15} rot={-8} />
      <FigLeaf x={44} y={100} s={0.95} rot={20} fill="#3d5c38" />
      <FigLeaf x={72} y={108} s={0.9} rot={-24} fill="#355232" />
    </g>
  )
}

function Cypress({ x, y, h = 280 }: { x: number; y: number; h?: number }) {
  const w = 22
  return (
    <g>
      <path
        d={`M${x} ${y} C${x - w} ${y + h * 0.28}, ${x - w * 0.9} ${y + h * 0.62}, ${x} ${y + h} C${x + w * 0.9} ${y + h * 0.62}, ${x + w} ${y + h * 0.28}, ${x} ${y}Z`}
        fill="#2a4630"
      />
      <path
        d={`M${x} ${y + 8} C${x - 10} ${y + h * 0.32}, ${x - 8} ${y + h * 0.58}, ${x} ${y + h * 0.72} C${x - 2} ${y + h * 0.5}, ${x + 4} ${y + h * 0.3}, ${x} ${y + 8}Z`}
        fill="#1e3626"
        opacity="0.55"
      />
    </g>
  )
}

export function HouseScene({ night }: { night: boolean }) {
  const glass = night ? "#f3c56a" : "#9ec2d4"
  const glassDeep = night ? "#e0a84a" : "#7ea8bc"
  const wall = night ? "#e8dfd2" : "#f6f1e8"
  const wallShade = night ? "#cfc3b2" : "#e4dbcc"
  const wallSide = night ? "#b9ad9c" : "#d4cbb8"
  const stone = night ? "#6a5e50" : "#c6b59a"
  const stoneTop = night ? "#7a6e5e" : "#d4c4a8"
  const hillBack = night ? "#243028" : "#7a8f62"
  const hillFront = night ? "#1c281e" : "#5f7348"
  return (
    <svg
      className={`bh-scene-art ${night ? "is-night" : "is-day"}`}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="bh-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? "#0b1220" : "#6ea8d0"} />
          <stop offset="55%" stopColor={night ? "#152030" : "#9ec6de"} />
          <stop offset="100%" stopColor={night ? "#1c2834" : "#c8dde8"} />
        </linearGradient>
        <linearGradient id="bh-pool" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={night ? "#1c3a48" : "#7ec0d2"} />
          <stop offset="100%" stopColor={night ? "#102830" : "#3e8aa0"} />
        </linearGradient>
        <filter id="bh-glow" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="10" />
        </filter>
      </defs>
      <rect width="1440" height="900" fill="url(#bh-sky)" />
      {night ? (
        <g fill="#f0ead8">
          <circle cx="1188" cy="96" r="22" opacity="0.9" />
          <circle cx="200" cy="70" r="1.2" opacity="0.7" />
          <circle cx="340" cy="120" r="1" opacity="0.55" />
          <circle cx="980" cy="64" r="1.1" opacity="0.65" />
          <circle cx="1320" cy="150" r="1" opacity="0.5" />
        </g>
      ) : (
        <g fill="#f7fbff" opacity="0.7">
          <ellipse cx="260" cy="110" rx="70" ry="18" />
          <ellipse cx="310" cy="100" rx="50" ry="16" />
          <ellipse cx="1080" cy="86" rx="80" ry="18" />
        </g>
      )}
      <path d="M0 520C200 480 380 500 560 540 820 590 1080 560 1440 510V900H0Z" fill={hillBack} />
      <path d="M0 600C240 560 480 590 720 630 1000 680 1220 650 1440 620V900H0Z" fill={hillFront} />

      <FigTree x={40} y={390} />
      <Cypress x={268} y={360} h={270} />
      <Cypress x={1276} y={350} h={300} />
      <Cypress x={1348} y={410} h={230} />

      {/* terrace / stone plinth */}
      <path d="M330 640 430 580 1190 580 1290 640 1290 688 330 688Z" fill={stone} />
      <path d="M330 640 430 580 1190 580 1290 640 1190 640 430 640Z" fill={stoneTop} />
      <path d="M330 640 1290 640 1290 652 330 652Z" fill={night ? "#4e443a" : "#a89478"} />

      {/* shadow of volumes on terrace */}
      <path d="M430 640 1188 640 1188 662 430 662Z" fill={night ? "#000" : "#8a7a62"} opacity="0.22" />

      {/* left loggia */}
      <path d="M430 580V430h250v150Z" fill={wall} />
      <path d="M680 430l28 18V598l-28-18Z" fill={wallSide} />
      <path d="M422 424h266l30 20-8 6H422Z" fill={wallShade} />
      {/* pergola beams */}
      <g stroke={night ? "#6a5a48" : "#8a7a62"} strokeWidth="3">
        <path d="M438 424V410h226v14" fill={night ? "#8a7a64" : "#d8c8a8"} stroke="none" />
        <path d="M450 410V428" />
        <path d="M500 410V428" />
        <path d="M550 410V428" />
        <path d="M600 410V428" />
        <path d="M650 410V428" />
        <path d="M438 410h226" />
      </g>
      <g fill={night ? "#2f4a2c" : "#3f5c38"}>
        <FigLeaf x={470} y={402} s={0.7} rot={-20} fill="#3f5c38" />
        <FigLeaf x={510} y={396} s={0.75} rot={10} fill="#2f4a2c" />
        <FigLeaf x={552} y={400} s={0.7} rot={-8} />
        <FigLeaf x={594} y={394} s={0.72} rot={18} fill="#355232" />
        <FigLeaf x={636} y={400} s={0.65} rot={-12} />
      </g>
      <path d="M452 580V452h56v128Z" fill={glass} />
      <path d="M526 580V452h56v128Z" fill={glassDeep} />
      <path d="M600 580V452h56v128Z" fill={glass} />
      <g fill="none" stroke={night ? "#c8b8a0" : "#f3eee6"} strokeWidth="3">
        <rect x="452" y="452" width="56" height="128" />
        <rect x="526" y="452" width="56" height="128" />
        <rect x="600" y="452" width="56" height="128" />
        <path d="M480 452v128M554 452v128M628 452v128" />
      </g>

      {/* centre hall */}
      <path d="M640 580V338h292v242Z" fill={wall} />
      <path d="M932 338l32 22V600l-32-20Z" fill={wallSide} />
      <path d="M632 328h308l34 24-10 6H632Z" fill={wallShade} />
      <path d="M668 428V360h78v68Z" fill={glass} />
      <path d="M762 428V360h78v68Z" fill={glassDeep} />
      <path d="M856 428V360h50v68Z" fill={glass} />
      <path d="M668 548V452h78v96Z" fill={glassDeep} />
      <path d="M762 548V452h78v96Z" fill={glass} />
      <path d="M856 580V452h50v128Z" fill={glassDeep} />
      <g fill="none" stroke={night ? "#c8b8a0" : "#f3eee6"} strokeWidth="3">
        <rect x="668" y="360" width="78" height="68" />
        <rect x="762" y="360" width="78" height="68" />
        <rect x="856" y="360" width="50" height="68" />
        <rect x="668" y="452" width="78" height="96" />
        <rect x="762" y="452" width="78" height="96" />
        <rect x="856" y="452" width="50" height="128" />
        <path d="M707 360v68M801 360v68M881 360v68M707 452v96M801 452v96M881 452v128M668 394h78M762 394h78M856 394h50M668 500h78M762 500h78" />
      </g>
      {night ? (
        <g filter="url(#bh-glow)" fill="#f3c56a" opacity="0.55">
          <rect x="668" y="360" width="78" height="68" />
          <rect x="762" y="360" width="78" height="68" />
          <rect x="856" y="360" width="50" height="68" />
          <rect x="668" y="452" width="78" height="96" />
          <rect x="762" y="452" width="78" height="96" />
          <rect x="856" y="452" width="50" height="128" />
        </g>
      ) : null}

      {/* right studio */}
      <path d="M930 580V400h240v180Z" fill={wallShade} />
      <path d="M1170 400l28 18V598l-28-18Z" fill={wallSide} />
      <path d="M922 392h256l30 20-8 6H922Z" fill={night ? "#cfc3b2" : "#ebe3d6"} />
      <path d="M958 520V430h78v90Z" fill={glass} />
      <path d="M1054 520V430h78v90Z" fill={glassDeep} />
      <path d="M980 580V536h150v44Z" fill={night ? "#3a3228" : "#5a4a3c"} />
      <g fill="none" stroke={night ? "#c8b8a0" : "#f3eee6"} strokeWidth="3">
        <rect x="958" y="430" width="78" height="90" />
        <rect x="1054" y="430" width="78" height="90" />
        <path d="M997 430v90M1093 430v90M958 475h78M1054 475h78" />
      </g>
      {night ? (
        <g filter="url(#bh-glow)" fill="#f3c56a" opacity="0.45">
          <rect x="958" y="430" width="78" height="90" />
          <rect x="1054" y="430" width="78" height="90" />
        </g>
      ) : null}

      {/* retaining wall under the terrace */}
      <path d="M330 688 1290 688 1330 820 290 820Z" fill={night ? "#4a4036" : "#a89478"} />
      <path d="M330 688 1290 688 1304 710 316 710Z" fill={night ? "#3a3228" : "#8e7a60"} />

      {/* pool, cut into the terrace front */}
      <path d="M430 688 1070 688 1140 790 360 790Z" fill="url(#bh-pool)" />
      <path d="M430 688 1070 688 1084 702 418 702Z" fill={night ? "#8aa0a8" : "#e8f6f6"} opacity="0.5" />
      <path d="M360 790 1140 790 1140 798 360 798Z" fill={night ? "#2a3a3c" : "#6a8a7a"} />
      {night ? (
        <g opacity="0.32">
          <rect x="668" y="710" width="70" height="46" fill="#f3c56a" />
          <rect x="762" y="710" width="70" height="46" fill="#f3c56a" />
          <rect x="856" y="718" width="40" height="40" fill="#f3c56a" />
        </g>
      ) : (
        <path d="M500 760 980 760" stroke="#d8ecec" strokeWidth="2.5" opacity="0.4" />
      )}

      {/* stone path */}
      <path d="M210 900 390 688 470 688 330 900Z" fill={night ? "#4a4036" : "#c2b196"} />
      <path d="M210 900 390 688 404 688 230 900Z" fill={night ? "#3a3228" : "#b4a284"} opacity="0.5" />
    </svg>
  )
}
