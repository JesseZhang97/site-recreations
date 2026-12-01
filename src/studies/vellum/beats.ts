export const frames = [
  { id: "room", src: "room", from: 0.05, peak: 0.12, to: 0.22 },
  { id: "desk", src: "desk", from: 0.16, peak: 0.26, to: 0.36 },
  { id: "floor", src: "floor", from: 0.30, peak: 0.38, to: 0.46 },
  { id: "plan", src: "plan", from: 0.40, peak: 0.48, to: 0.58 },
  { id: "massing", src: "massing", from: 0.52, peak: 0.60, to: 0.70 },
  { id: "rooms", src: "rooms", from: 0.64, peak: 0.72, to: 0.82 },
  { id: "mark", src: "mark", from: 0.76, peak: 0.84, to: 0.92 },
  { id: "table", src: "table", from: 0.86, peak: 0.90, to: 0.94 },
] as const

export const cards = [
  {
    id: "sheet",
    num: "01",
    kicker: "The first sheet",
    title: "The court is drawn first.",
    line: "A low house is planned around an open square, with one tree in the middle, before any wall is raised.",
    from: 0.40,
    to: 0.56,
    side: "left" as const,
  },
  {
    id: "rise",
    num: "02",
    kicker: "The court rises",
    title: "The same lines become a mass.",
    line: "The drawing leaves the page as a low model, open in the middle, still sitting on the table.",
    from: 0.56,
    to: 0.70,
    side: "right" as const,
  },
  {
    id: "rooms",
    num: "03",
    kicker: "The rooms",
    title: "The rooms sit around the court.",
    line: "The roofs come off the model, and the same low rooms keep the tree in the middle.",
    from: 0.68,
    to: 0.80,
    side: "left" as const,
  },
  {
    id: "mark",
    num: "04",
    kicker: "A mark on the sheet",
    title: "One wing is held in ink.",
    line: "A small rust loop on the plan names the room that will open to the court.",
    from: 0.80,
    to: 0.90,
    side: "right" as const,
  }
]
