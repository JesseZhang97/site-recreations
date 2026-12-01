export type Work = {
  slug: string
  title: string
  year: string
  kind: string
  catalog: string
  runtime: string
  line: string
  body: string
  note: string
  sleeve: string
  ink: string
  band: string
  variant: "hold" | "snow" | "splice" | "sync" | "hours"
}

export const works: Work[] = [
  {
    slug: "hold-tone",
    title: "Hold Tone",
    year: "2026",
    kind: "Title sequence",
    catalog: "HS-01",
    runtime: "01:00",
    line: "A room waits before anyone speaks.",
    body: "A short title made from the hum between takes. The picture holds still. The signal does not.",
    note: "One minute of hold, recorded after the room had already gone quiet. The tone was left in the take.",
    sleeve: "#1b1712",
    ink: "#e8d7b0",
    band: "#6d4a2b",
    variant: "hold",
  },
  {
    slug: "snow-pack",
    title: "Snow Pack",
    year: "2025",
    kind: "Grain study",
    catalog: "HS-02",
    runtime: "02:40",
    line: "Static as a material, not a fault.",
    body: "A study of falling noise over a dark field. The tracking slips, then finds the edge of a frame and stays there.",
    note: "Shot off a deck with the input unplugged. The grain is the picture.",
    sleeve: "#12161c",
    ink: "#c9d4e0",
    band: "#3d5a73",
    variant: "snow",
  },
  {
    slug: "spliced",
    title: "Spliced",
    year: "2025",
    kind: "Night edit",
    catalog: "HS-03",
    runtime: "03:12",
    line: "Cuts made with the deck still warm.",
    body: "Road lamps, a kitchen window, a last bus. The joins are visible on purpose. The tape remembers the hands that cut it.",
    note: "Four night fragments, joined on the bench and left with their cuts unhidden.",
    sleeve: "#201014",
    ink: "#f0c9c2",
    band: "#8a3a3a",
    variant: "splice",
  },
  {
    slug: "sync-pulse",
    title: "Sync Pulse",
    year: "2024",
    kind: "Clock piece",
    catalog: "HS-04",
    runtime: "00:29",
    line: "A pulse you can count with your thumb.",
    body: "Twenty-nine points of light against a timed grid. The work is the interval, not the image that sits inside it.",
    note: "A click, a gap, a click. The grid is drawn in the dark between them.",
    sleeve: "#10140f",
    ink: "#d5e8c8",
    band: "#4a6b38",
    variant: "sync",
  },
  {
    slug: "after-hours",
    title: "After Hours",
    year: "2024",
    kind: "Studio reel",
    catalog: "HS-05",
    runtime: "04:18",
    line: "The practice after the building goes quiet.",
    body: "Monitors left on, a chair, a long take of nobody arriving. The color drifts as the tubes warm down.",
    note: "Recorded after the last desk lamp went out. The tubes were allowed to cool in the shot.",
    sleeve: "#16110f",
    ink: "#e6d0b0",
    band: "#7a5a28",
    variant: "hours",
  },
]
