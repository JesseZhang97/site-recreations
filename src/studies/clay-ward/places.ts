export type Place = {
  slug: string
  name: string
  note: string
  x: number
  y: number
}

export const places: Place[] = [
  { slug: "kiln", name: "The kiln", note: "A low brick room at the edge of the steps.", x: 28, y: 38 },
  { slug: "well", name: "The well", note: "The square still holds water after rain.", x: 52, y: 46 },
  { slug: "stair", name: "The long stair", note: "A clay flight between the two terraces.", x: 40, y: 62 },
  { slug: "fig", name: "The fig court", note: "Four houses share the same tree.", x: 68, y: 34 },
]
