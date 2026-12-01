export type Sheet = {
  slug: string
  number: string
  title: string
  kicker: string
  body: string
}

export const sheets: Sheet[] = [
  {
    slug: "width",
    number: "01",
    title: "Width",
    kicker: "A line that holds its width, and no further.",
    body: "A reglet is a thin strip used to keep type in place. This season treats measure as a visible tool: bars, margins, and the quiet space between them.",
  },
  {
    slug: "align",
    number: "02",
    title: "Align",
    kicker: "Edges that agree without a grid drawn in ink.",
    body: "Sheets in this room line up on a shared left rail. The type does not shout the structure. It sits on it.",
  },
  {
    slug: "lead",
    number: "03",
    title: "Lead",
    kicker: "The air between one line and the next.",
    body: "Leading is not empty. It is the pace of reading. These sheets keep a steady step so the eye can walk without stumbling.",
  },
  {
    slug: "season",
    number: "04",
    title: "Season",
    kicker: "Four short studies, one typographic year.",
    body: "Reglet is a composition season, not a course under someone else’s name. The sheets, measures, and copy were written here.",
  },
]
