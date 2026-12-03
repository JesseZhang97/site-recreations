export type VoiceId =
  | "tap"
  | "palm"
  | "floor"
  | "stringA"
  | "stringB"
  | "stringC"
  | "wash"

export const voices: { id: VoiceId; label: string }[] = [
  { id: "tap", label: "Tap" },
  { id: "palm", label: "Palm" },
  { id: "floor", label: "Floor" },
  { id: "stringA", label: "Wire 01" },
  { id: "stringB", label: "Wire 02" },
  { id: "stringC", label: "Wire 03" },
  { id: "wash", label: "Wash" },
]

export type Grid = boolean[][]

export function emptyGrid(): Grid {
  return voices.map(() => Array.from({ length: 16 }, () => false))
}

export function cloneGrid(grid: Grid): Grid {
  return grid.map((row) => [...row])
}

function cells(hits: number[][]): Grid {
  const grid = emptyGrid()
  hits.forEach((steps, row) => {
    steps.forEach((step) => {
      if (step >= 1 && step <= 16) grid[row][step - 1] = true
    })
  })
  return grid
}

export type Track = {
  slug: string
  title: string
  number: number
  bpm: number
  note: string
  pattern: Grid
}

export const tracks: Track[] = [
  {
    slug: "hall-tone",
    title: "Hall Tone",
    number: 1,
    bpm: 108,
    note: "A slow count in a narrow stair.",
    pattern: cells([
      [1, 5, 9, 11, 13],
      [5, 13],
      [1, 3, 8, 11],
      [1, 8],
      [4, 12],
      [7, 15],
      [1, 9],
    ]),
  },
  {
    slug: "low-step",
    title: "Low Step",
    number: 2,
    bpm: 118,
    note: "A heavier walk along the hall.",
    pattern: cells([
      [1, 4, 7, 10, 13, 16],
      [3, 7, 11, 15],
      [1, 5, 9, 13],
      [2, 6, 10],
      [8, 16],
      [4, 12],
      [1],
    ]),
  },
  {
    slug: "paper-drum",
    title: "Paper Drum",
    number: 3,
    bpm: 96,
    note: "Soft hits on a dry desk.",
    pattern: cells([
      [1, 9],
      [5, 7, 13],
      [1, 4, 9, 12],
      [3, 11],
      [6, 14],
      [8, 16],
      [1, 5, 9, 13],
    ]),
  },
  {
    slug: "after-rain",
    title: "After Rain",
    number: 4,
    bpm: 102,
    note: "A thin loop for the late window.",
    pattern: cells([
      [1, 8, 13],
      [5, 16],
      [1, 6, 11],
      [1, 9, 15],
      [4, 12],
      [7, 10],
      [1, 13],
    ]),
  },
]

export const roomTitle = "Hall Tone"
export const roomLine = "Four short loops from a west fen room."
