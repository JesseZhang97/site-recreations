export type Jar = {
  slug: string
  name: string
  kind: string
  line: string
  body: string
  fill: string
  label: string
  ink: string
  band: string
}

export const jars: Jar[] = [
  {
    slug: "late-fig",
    name: "Late Fig",
    kind: "Conserve",
    line: "Kept after the last warm week.",
    body: "A dark fig conserve from the west slope. The fruit is cooked down with a little lemon leaf and nothing else.",
    fill: "#8a3a1c",
    label: "#c66a3a",
    ink: "#2a140c",
    band: "#f0d8b8",
  },
  {
    slug: "slope-olive",
    name: "Slope Olive",
    kind: "In oil",
    line: "Picked when the skin just yields.",
    body: "Green olives in our own oil, with a sprig of wild fennel. They are meant for the table, not for display.",
    fill: "#6a7a38",
    label: "#d7e0c4",
    ink: "#243014",
    band: "#3f5a28",
  },
  {
    slug: "west-quince",
    name: "West Quince",
    kind: "Paste",
    line: "Cut when the kitchen starts to smell of it.",
    body: "A firm quince paste, sliced for cheese or toast. The colour holds a long gold, not a red.",
    fill: "#c4892a",
    label: "#f0c56a",
    ink: "#3a240c",
    band: "#8a4a14",
  },
  {
    slug: "hill-fennel",
    name: "Hill Fennel",
    kind: "Herb oil",
    line: "The path between the trees, in a bottle.",
    body: "Oil steeped with hillside fennel and a little lemon peel. A spoon is enough.",
    fill: "#c4b46a",
    label: "#efe6c8",
    ink: "#2c2a14",
    band: "#7a6a28",
  },
  {
    slug: "dark-plum",
    name: "Dark Plum",
    kind: "Butter",
    line: "The late fruit, slowed on the stove.",
    body: "A thick plum butter, almost black in the jar. It is for morning bread and for the end of a meal.",
    fill: "#4a1630",
    label: "#2a1830",
    ink: "#f0e4d0",
    band: "#d8a0b8",
  },
]
