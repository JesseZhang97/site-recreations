type HillProps = { night?: boolean; then?: boolean; variant?: "strip" | "map" }

function roof(night: boolean, then: boolean) {
  if (night) return then ? "#3a2a22" : "#4a3428"
  return then ? "#a87850" : "#c49060"
}
function wall(night: boolean, then: boolean) {
  if (night) return then ? "#5a4a3c" : "#6a5a48"
  return then ? "#d8c4a4" : "#ead8b8"
}
function grass(night: boolean, then: boolean) {
  if (night) return then ? "#243028" : "#2a3a2c"
  return then ? "#7a8a58" : "#6a8a52"
}

function House({
  x,
  y,
  w,
  h,
  night,
  then,
  rot = -8,
}: {
  x: number
  y: number
  w: number
  h: number
  night: boolean
  then: boolean
  rot?: number
}) {
  const lit = night && !then
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 ${h * 0.35}h${w}v${h * 0.65}H0Z`} fill={wall(night, then)} />
      <path d={`M0 ${h * 0.35}L${w * 0.5} 0 ${w} ${h * 0.35}Z`} fill={roof(night, then)} />
      {lit ? <rect x={w * 0.35} y={h * 0.5} width={w * 0.22} height={h * 0.22} fill="#f0c56a" /> : null}
    </g>
  )
}

function Tree({ x, y, s = 1, night = false }: { x: number; y: number; s?: number; night?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="0" r="16" fill={night ? "#1e3220" : "#3a5a30"} />
      <circle cx="8" cy="-6" r="11" fill={night ? "#2a4630" : "#4a6a38"} />
    </g>
  )
}

export function HillWorld({ night = false, then = false, variant = "map" }: HillProps) {
  const soil = night ? (then ? "#3a3228" : "#4a3e32") : then ? "#c4a47a" : "#d8b896"
  const road = night ? "#2a241c" : "#6a5a48"
  const court = night ? "#5a4e40" : "#e6d2b0"
  return (
    <svg
      className={`cw-hill ${variant === "strip" ? "is-strip" : "is-map"} ${night ? "is-night" : "is-day"}`}
      viewBox="0 0 1000 700"
      preserveAspectRatio={variant === "strip" ? "xMidYMid slice" : "xMidYMid meet"}
      aria-hidden="true"
    >
      <rect width="1000" height="700" fill={grass(night, then)} />
      <path d="M0 80C200 40 400 60 600 120 780 170 900 140 1000 90V700H0Z" fill={soil} />
      <path d="M0 260C180 220 360 250 540 300 760 360 900 330 1000 280V700H0Z" fill={night ? "#3a3228" : "#c8a878"} opacity="0.45" />

      {/* roads */}
      <path d="M40 330H960" stroke={road} strokeWidth="28" strokeLinecap="round" />
      <path d="M520 80V640" stroke={road} strokeWidth="24" strokeLinecap="round" />
      <path d="M200 330C200 420 280 500 400 560" stroke={road} strokeWidth="16" fill="none" />

      {/* the well at ~52,46 */}
      <rect x="470" y="280" width="110" height="90" fill={court} />
      <circle cx="525" cy="325" r="22" fill={night ? "#1c3040" : "#6a9aaa"} stroke="#8a7a62" strokeWidth="6" />
      <circle cx="525" cy="325" r="8" fill={night ? "#0e1820" : "#3a6a78"} />

      {/* the kiln at ~28,38 */}
      <g transform="translate(200 220)">
        <rect x="0" y="30" width="110" height="70" fill={then ? "#8a5a3a" : "#a86a42"} />
        <path d="M0 30h110L80 0H20Z" fill={roof(night, then)} />
        <rect x="78" y="-28" width="16" height="36" fill={night ? "#4a3a30" : "#8a6a52"} />
        <circle cx="86" cy="-32" r="10" fill={night ? "#6a5040" : "#c4a078"} />
        {night && !then ? <circle cx="86" cy="52" r="7" fill="#f0c56a" /> : null}
      </g>

      {/* the long stair at ~40,62 */}
      <g transform="translate(330 400)">
        <path d="M0 0 120 20 200 130 60 120Z" fill={night ? "#5a4a3c" : "#d2b08a"} />
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            d={`M${10 + i * 18} ${8 + i * 12}l90 12 8 14-90-12Z`}
            fill={i % 2 ? (night ? "#4a3c30" : "#c4a078") : (night ? "#6a5a48" : "#e0c49a")}
          />
        ))}
      </g>

      {/* the fig court at ~68,34 */}
      <g transform="translate(600 160)">
        <rect x="0" y="20" width="180" height="140" fill={court} />
        <House x={8} y={24} w={50} h={46} night={night} then={then} rot={-6} />
        <House x={120} y={28} w={50} h={46} night={night} then={then} rot={8} />
        <House x={14} y={96} w={50} h={46} night={night} then={then} rot={4} />
        <House x={118} y={100} w={50} h={46} night={night} then={then} rot={-10} />
        <Tree x={90} y={90} s={1.6} night={night} />
      </g>

      {/* scattered houses, irregular, not a regular housing grid */}
      <House x={80} y={140} w={70} h={58} night={night} then={then} rot={-14} />
      <House x={150} y={170} w={54} h={50} night={night} then={then} rot={10} />
      <House x={70} y={400} w={80} h={60} night={night} then={then} rot={-4} />
      <House x={160} y={460} w={64} h={52} night={night} then={then} rot={12} />
      <House x={620} y={400} w={74} h={56} night={night} then={then} rot={-16} />
      <House x={720} y={360} w={60} h={50} night={night} then={then} rot={6} />
      <House x={800} y={200} w={70} h={54} night={night} then={then} rot={-8} />
      <House x={860} y={280} w={58} h={48} night={night} then={then} rot={14} />
      <House x={780} y={480} w={80} h={60} night={night} then={then} rot={-6} />
      <House x={380} y={120} w={56} h={48} night={night} then={then} rot={8} />

      <Tree x={120} y={250} night={night} />
      <Tree x={300} y={180} s={1.2} night={night} />
      <Tree x={880} y={160} s={1.3} night={night} />
      <Tree x={250} y={520} night={night} />
      <Tree x={900} y={500} s={1.15} night={night} />
      <Tree x={480} y={200} night={night} />
    </svg>
  )
}
