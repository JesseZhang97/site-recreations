export const frames = [
  { id: "room", src: "room", from: 0.06, peak: 0.14, to: 0.28 },
  { id: "desk", src: "desk", from: 0.2, peak: 0.32, to: 0.46 },
  { id: "floor", src: "floor", from: 0.38, peak: 0.48, to: 0.6 },
  { id: "plan", src: "plan", from: 0.52, peak: 0.62, to: 0.74 },
  { id: "massing", src: "massing", from: 0.66, peak: 0.78, to: 0.96 },
] as const

export const cards = [
  {
    id: "sheet",
    num: "01",
    kicker: "The first sheet",
    title: "The court is drawn first.",
    line: "A low house is planned around an open square, with one tree in the middle, before any wall is raised.",
    from: 0.46,
    to: 0.70,
    side: "left" as const,
  },
  {
    id: "rise",
    num: "02",
    kicker: "The court rises",
    title: "The same lines become a mass.",
    line: "The drawing leaves the page as a low model, open in the middle, still sitting on the table.",
    from: 0.72,
    to: 0.90,
    side: "right" as const,
  },
]
