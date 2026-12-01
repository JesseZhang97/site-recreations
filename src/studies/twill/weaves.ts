export type Weave = {
  slug: string
  name: string
  fibre: string
  width: string
  length: string
  use: string
  body: string
  cloth: string
  ink: string
}

export const weaves: Weave[] = [
  {
    slug: "cotton",
    name: "Plain Cotton",
    fibre: "Unbleached cotton",
    width: "20 mm",
    length: "8 m",
    use: "Cuffs, bags, and everyday tears.",
    body: "A tight plain weave that takes a needle and a wash. The adhesive is starch-based and meant for cloth, not for cartons.",
    cloth: "#e8d9c0",
    ink: "#2a2218",
  },
  {
    slug: "linen",
    name: "Slub Linen",
    fibre: "Flax slub",
    width: "25 mm",
    length: "6 m",
    use: "Heavier coats and worn elbows.",
    body: "A slightly irregular linen with a visible slub. It holds on wool and canvas, and it softens after the first wash.",
    cloth: "#c9b58a",
    ink: "#241c14",
  },
  {
    slug: "paper",
    name: "Paper Tape",
    fibre: "Kraft paper",
    width: "24 mm",
    length: "10 m",
    use: "Patterns, labels, and temporary holds.",
    body: "A paper tape for marking and mock-ups. Tear it by hand. It is not for garments that go in the wash.",
    cloth: "#c4a574",
    ink: "#2b1c10",
  },
]
