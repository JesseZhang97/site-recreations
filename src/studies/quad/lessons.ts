export type Section = {
  id: string
  num: string
  title: string
  items: { label: string; line: string }[]
  note: string
}

export type FormatLesson = {
  id: string
  num: string
  title: string
  word: string
  ratio: string
  kind: "upright" | "wide" | "round" | "point"
  lede: string
  sections: Section[]
}

export const formats: FormatLesson[] = [
  {
    id: "upright",
    num: "1",
    title: "Upright",
    word: "UPRIGHT",
    ratio: "2 : 3",
    kind: "upright",
    lede: "A tall field asks the eye to climb. Keep the long edge busy, and let the short edge stay quiet.",
    sections: [
      {
        id: "use",
        num: "1.1",
        title: "Use",
        items: [
          { label: "Pocket", line: "A narrow column that is held in the hand." },
          { label: "Broadsheet", line: "A tall page that is read at arm’s length." },
          { label: "Column", line: "A stacked measure inside a wider sheet." },
        ],
        note: "Name the use first. The proportion follows the hand, not the other way around.",
      },
      {
        id: "geometry",
        num: "1.2",
        title: "Geometry",
        items: [
          { label: "Tall ratio", line: "The height leads. The width is a restraint." },
          { label: "Straight sides", line: "The long edges become the ruling lines." },
          { label: "Tight corners", line: "Square corners keep the climb from drifting." },
        ],
        note: "Draw the box before the type. The box is already a composition.",
      },
      {
        id: "perception",
        num: "1.3",
        title: "Perception",
        items: [
          { label: "Reads taller", line: "The same line looks longer when the field is upright." },
          { label: "Narrow field", line: "The eye has less room to wander sideways." },
          { label: "Held tension", line: "A short width tightens every decision inside it." },
        ],
        note: "If a line feels cramped, the field may be doing its job. Do not widen it too soon.",
      },
      {
        id: "balance",
        num: "1.4",
        title: "Balance",
        items: [
          { label: "Center weight", line: "A single axis down the middle will hold." },
          { label: "Steady stack", line: "Stack, do not scatter, across the short side." },
          { label: "Strong axis", line: "Let one vertical rule carry the page." },
        ],
        note: "An upright field already has a spine. Put the weight on it.",
      },
    ],
  },
  {
    id: "wide",
    num: "2",
    title: "Wide",
    word: "WIDE",
    ratio: "16 : 9",
    kind: "wide",
    lede: "A wide field lets the eye travel. The baseline becomes the ground, and the horizon does the work.",
    sections: [
      {
        id: "use",
        num: "2.1",
        title: "Use",
        items: [
          { label: "Desk", line: "A screen that is read from a still chair." },
          { label: "Card", line: "A short, wide object that is turned in the hand." },
          { label: "Spread", line: "Two pages that open as one field." },
        ],
        note: "A wide use often means a still viewer. You can afford a longer line.",
      },
      {
        id: "geometry",
        num: "2.2",
        title: "Geometry",
        items: [
          { label: "Broad ratio", line: "The width leads. The height is a lid." },
          { label: "Long edges", line: "The horizontals become the ruling lines." },
          { label: "Open corners", line: "The short sides must not pinch the line." },
        ],
        note: "If the line outruns the eye, shorten the measure, not the field.",
      },
      {
        id: "perception",
        num: "2.3",
        title: "Perception",
        items: [
          { label: "Reads wider", line: "The same mark feels calmer in a long field." },
          { label: "Broad focus", line: "The eye can rest on more than one point at once." },
          { label: "Quiet feel", line: "Width loosens tension unless you add a hard edge." },
        ],
        note: "Calm is not emptiness. A wide field still needs a reason to stop.",
      },
      {
        id: "balance",
        num: "2.4",
        title: "Balance",
        items: [
          { label: "Strong baseline", line: "Give the type a ground to stand on." },
          { label: "Grounded feel", line: "Weight the lower third, and let the upper air work." },
          { label: "Even travel", line: "Do not leave one side of the horizon empty without cause." },
        ],
        note: "The baseline is the horizon. If it wobbles, the whole field lists.",
      },
    ],
  },
  {
    id: "round",
    num: "3",
    title: "Round",
    word: "ROUND",
    ratio: "1 : 1",
    kind: "round",
    lede: "A round field has no corner to rest in. The center becomes the only quiet place.",
    sections: [
      {
        id: "use",
        num: "3.1",
        title: "Use",
        items: [
          { label: "Seal", line: "A mark that is meant to be held as a single thought." },
          { label: "Window", line: "A lens that crops the world to a center." },
          { label: "Dial", line: "A path that wants to be walked around, not across." },
        ],
        note: "If the content has a preferred corner, it may not belong in a circle.",
      },
      {
        id: "geometry",
        num: "3.2",
        title: "Geometry",
        items: [
          { label: "Even radius", line: "Every edge is the same distance from the center." },
          { label: "Curved edge", line: "There is no straight side to align a line to." },
          { label: "No corner", line: "Nothing in the field can hide in a right angle." },
        ],
        note: "Compose with diameters and rings. Lines that ignore the center will feel lost.",
      },
      {
        id: "perception",
        num: "3.3",
        title: "Perception",
        items: [
          { label: "Drawn inward", line: "The eye falls toward the middle, then circles." },
          { label: "Soft close", line: "The edge is continuous, so the exit is never a corner." },
          { label: "Held center", line: "A mark off-center will feel as if it is sliding." },
        ],
        note: "If you need tension, offset a little, then give the eye a way back.",
      },
      {
        id: "balance",
        num: "3.4",
        title: "Balance",
        items: [
          { label: "Center hold", line: "Put the main thought on the center, or orbit it evenly." },
          { label: "Even weight", line: "A heavy side will spin the field." },
          { label: "Quiet ring", line: "Leave a margin of air inside the edge." },
        ],
        note: "The rim is a boundary, not a place to stack type.",
      },
    ],
  },
  {
    id: "point",
    num: "4",
    title: "Point",
    word: "POINT",
    ratio: "3 : 4",
    kind: "point",
    lede: "A pointed field has a direction built in. The apex is already a movement.",
    sections: [
      {
        id: "use",
        num: "4.1",
        title: "Use",
        items: [
          { label: "Banner", line: "A shape that points, then stops." },
          { label: "Badge", line: "A short message with a clear head." },
          { label: "Pointer", line: "A field that is itself a direction." },
        ],
        note: "If the content has no direction, a pointed field will invent one for it.",
      },
      {
        id: "geometry",
        num: "4.2",
        title: "Geometry",
        items: [
          { label: "Three edges", line: "Every side is a path toward a meeting." },
          { label: "One apex", line: "The sharp corner is the only climax." },
          { label: "Uneven base", line: "The wide edge is the only rest." },
        ],
        note: "Align type to an edge, not to a hidden rectangle inside the triangle.",
      },
      {
        id: "perception",
        num: "4.3",
        title: "Perception",
        items: [
          { label: "Forward pull", line: "The eye arrives at the apex whether you ask or not." },
          { label: "Raised tension", line: "Sharp corners make even quiet type feel urgent." },
          { label: "Unstable rest", line: "A thought placed mid-face will feel temporary." },
        ],
        note: "Use the pull, or work against it on purpose. Do not ignore it.",
      },
      {
        id: "balance",
        num: "4.4",
        title: "Balance",
        items: [
          { label: "Base weight", line: "Give the wide edge enough mass to stand." },
          { label: "Apex air", line: "Do not crowd the sharp corner with type." },
          { label: "One direction", line: "Let every mark agree on where the field is going." },
        ],
        note: "If the triangle feels tippy, the weight is too close to the point.",
      },
    ],
  },
]

export const advice = [
  { num: "0", title: "The field is part of the idea.", line: "Do not fill a shape. Let the shape decide what can be said." },
  { num: "1", title: "Split a field if it helps the hand.", line: "A large format can be two smaller ones that still belong together." },
  { num: "2", title: "Make the edges work.", line: "A boundary is not a frame you forget. It is a line in the composition." },
]
