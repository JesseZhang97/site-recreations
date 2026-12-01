export type Project = {
  slug: string
  name: string
  years: string
  tag: string
  kind: "image" | "lamp" | "harbour"
  lede: string
  body: string
}

export const projects: Project[] = [
  {
    slug: "ridge",
    name: "Ridge Ledger",
    years: "2024–2026",
    tag: "Coding project",
    kind: "image",
    lede: "A quiet board for stones, papers, and the tools that sit beside them.",
    body: "Ridge Ledger holds a working shelf of references. Each tile is a material or a small instrument, kept on a dark desk so the hand can compare one thing with the next. The study is our own shelf, not a collected catalogue of other people's work.",
  },
  {
    slug: "lamp",
    name: "Lamp Mono",
    years: "2025",
    tag: "Coding project",
    kind: "lamp",
    lede: "A monospaced lamp for setting a line and checking its weight.",
    body: "Lamp Mono is a small type tool. It keeps a single line in view, and it lets the maker change the measure without leaving the desk. The orange form is a sign for the lamp, not a product mark from another studio.",
  },
  {
    slug: "flood",
    name: "Flood Marks",
    years: "2025",
    tag: "Coding project",
    kind: "image",
    lede: "Three wells for a colour, a bound, and a slide.",
    body: "Flood Marks is a colour instrument. One well is empty and waiting, one holds a pearly mix, and one slides a short gradient. It is a tool we invented for this study, not a recreation of another maker's panel.",
  },
  {
    slug: "harbour",
    name: "Harbour Notes",
    years: "2020–2022",
    tag: "Coding project",
    kind: "harbour",
    lede: "A place to keep short notes beside a long piece of work.",
    body: "Harbour Notes began as a drawer for remarks that did not belong in the main file. The drawer stayed simple: a teal field, a short name, and a date. It is still the quietest of these studies.",
  },
]

export const talks = [
  {
    id: "morning",
    title: "Studio morning",
    line: "Type, use, and a short walk through a working file.",
    year: "2024",
    kind: "morning" as const,
  },
  {
    id: "soft",
    title: "Soft tools",
    line: "A talk on instruments that still feel made by hand.",
    year: "2023",
    kind: "soft" as const,
  },
]
