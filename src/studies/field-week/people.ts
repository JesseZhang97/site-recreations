export type Person = {
  slug: string
  name: string
  note: string
  ground: string
  ink: string
  shirt: string
}

export const people: Person[] = [
  {
    slug: "ada-lin",
    name: "Ada Lin",
    note: "Pencil and river light.",
    ground: "#d8a85a",
    ink: "#1a1814",
    shirt: "#3a5a48",
  },
  {
    slug: "nour",
    name: "Nour Hassan",
    note: "Looks first, then draws.",
    ground: "#e6c86a",
    ink: "#1c1810",
    shirt: "#2a3a28",
  },
  {
    slug: "remy-cho",
    name: "Remy Cho",
    note: "A pocket sketchbook.",
    ground: "#8a9a7a",
    ink: "#141814",
    shirt: "#efe6d4",
  },
  {
    slug: "sila-ortiz",
    name: "Sila Ortiz",
    note: "Draws the path, not the view.",
    ground: "#c4b49a",
    ink: "#1a1410",
    shirt: "#6a3a32",
  },
]
