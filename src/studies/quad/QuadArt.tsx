type Kind = "upright" | "wide" | "round" | "point"

export function FormatShape({ kind, className = "" }: { kind: Kind; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 200 200" aria-hidden="true">
      {kind === "upright" ? <rect x="62" y="18" width="76" height="164" /> : null}
      {kind === "wide" ? <rect x="18" y="68" width="164" height="64" /> : null}
      {kind === "round" ? <circle cx="100" cy="100" r="74" /> : null}
      {kind === "point" ? <polygon points="100,18 182,178 18,178" /> : null}
    </svg>
  )
}

export function FormatStrip() {
  return (
    <div className="qd-strip" aria-hidden="true">
      <FormatShape kind="upright" />
      <FormatShape kind="wide" />
      <FormatShape kind="round" />
      <FormatShape kind="point" />
    </div>
  )
}

export function WordReel({ word, lines = 8 }: { word: string; lines?: number }) {
  const row = `${word}  `
  return (
    <div className="qd-reel" aria-hidden="true">
      <div className="qd-reel-in">
        {Array.from({ length: lines * 2 }, (_, index) => (
          <span key={index}>{row.repeat(4)}</span>
        ))}
      </div>
    </div>
  )
}
