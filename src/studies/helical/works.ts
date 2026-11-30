export type Work = {
  slug: string
  title: string
  year: string
  kind: string
  line: string
  body: string
  sleeve: string
  ink: string
  band: string
}

export const works: Work[] = [
  {
    slug: "hold-tone",
    title: "Hold Tone",
    year: "2026",
    kind: "Title sequence",
    line: "A room waits before anyone speaks.",
    body: "A short title made from the hum between takes. The picture holds still. The signal does not.",
    sleeve: "#1b1712",
    ink: "#e8d7b0",
    band: "#6d4a2b",
  },
  {
    slug: "snow-pack",
    title: "Snow Pack",
    year: "2025",
    kind: "Grain study",
    line: "Static as a material, not a fault.",
    body: "A study of falling noise over a dark field. The tracking slips, then finds the edge of a frame and stays there.",
    sleeve: "#12161c",
    ink: "#c9d4e0",
    band: "#3d5a73",
  },
  {
    slug: "spliced",
    title: "Spliced",
    year: "2025",
    kind: "Night edit",
    line: "Cuts made with the deck still warm.",
    body: "Road lamps, a kitchen window, a last bus. The joins are visible on purpose. The tape remembers the hands that cut it.",
    sleeve: "#201014",
    ink: "#f0c9c2",
    band: "#8a3a3a",
  },
  {
    slug: "sync-pulse",
    title: "Sync Pulse",
    year: "2024",
    kind: "Clock piece",
    line: "A pulse you can count with your thumb.",
    body: "Twenty-nine points of light against a timed grid. The work is the interval, not the image that sits inside it.",
    sleeve: "#10140f",
    ink: "#d5e8c8",
    band: "#4a6b38",
  },
  {
    slug: "after-hours",
    title: "After Hours",
    year: "2024",
    kind: "Studio reel",
    line: "The practice after the building goes quiet.",
    body: "Monitors left on, a chair, a long take of nobody arriving. The color drifts as the tubes warm down.",
    sleeve: "#16110f",
    ink: "#e6d0b0",
    band: "#7a5a28",
  },
]
