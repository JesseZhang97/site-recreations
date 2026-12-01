export type Place = {
  slug: string
  name: string
  note: string
  x: number
  y: number
}

export const places: Place[] = [
  { slug: "kiln", name: "The kiln", note: "A low brick room at the edge of the steps.", x: 18, y: 58 },
  { slug: "well", name: "The well", note: "The court still holds water after rain.", x: 61, y: 82 },
  { slug: "stair", name: "The long stair", note: "A clay flight between the two terraces.", x: 42, y: 62 },
  { slug: "fig", name: "The fig court", note: "Four houses share the same tree.", x: 78, y: 38 },
]
