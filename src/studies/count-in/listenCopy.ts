import { tracks, type Track } from "./tracks"

export type ListenSide = "A1" | "A2" | "B1" | "B2"

export type ListenTrack = Track & {
  side: ListenSide
  lede: string
  body: string
}

/** Sixteen bars of 4/4 at the written BPM — a loop, not a scraped master. */
export function loopSeconds(bpm: number) {
  return (16 * 4 * 60) / bpm
}

export function formatTime(seconds: number) {
  const t = Math.max(0, seconds)
  const m = Math.floor(t / 60)
  const s = Math.floor(t % 60)
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`
}

export const listenTracks: ListenTrack[] = [
  {
    ...tracks[0],
    side: "A1",
    lede: "Hall Tone",
    body: "I started this as a count on the stair, just to hear the hall take the tap back. It felt like the right loop to name the room after.",
  },
  {
    ...tracks[2],
    side: "A2",
    lede: "Paper Drum",
    body: "Soft hits on the desk by the window — dry and close, before the room opens up. I left the space in so the fen can still be heard.",
  },
  {
    ...tracks[1],
    side: "B1",
    lede: "Low Step",
    body: "A heavier walk down the same hall. I wanted the floor to carry more of the weight, and the wires to sit just off the step.",
  },
  {
    ...tracks[3],
    side: "B2",
    lede: "After Rain",
    body: "A thinner loop for late light on the glass, after the fen had gone quiet. I wrote it last, when the room had already cooled.",
  },
]

export const aSide = listenTracks.filter((item) => item.side.startsWith("A"))
export const bSide = listenTracks.filter((item) => item.side.startsWith("B"))
