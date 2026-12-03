export type Node = {
  id: string
  line: string
  choices?: { label: string; next: string }[]
  letter?: boolean
}

export const nodes: Record<string, Node> = {
  start: {
    id: "start",
    line: "I’m Wren. I keep the desk. What brings you in?",
    choices: [
      { label: "I came to look at the work.", next: "work" },
      { label: "I only wanted to say hello.", next: "hello" },
      { label: "I have a letter.", next: "letter" },
    ],
  },
  work: {
    id: "work",
    line: "The boards are on the left wall. Recent sheets, all ours: a path, a lamp, a late window.",
    choices: [
      { label: "Tell me about the late window.", next: "window" },
      { label: "I’ll write instead.", next: "letter" },
    ],
  },
  hello: {
    id: "hello",
    line: "Hello is enough. The kettle is on. Stay as long as the light lasts.",
    choices: [
      { label: "I’ll look at the work after all.", next: "work" },
      { label: "I’ll leave a letter.", next: "letter" },
    ],
  },
  window: {
    id: "window",
    line: "That sheet is a west window at the end of a hill. The paper is still a little damp from the wash.",
    choices: [
      { label: "Thank you. I’ll write.", next: "letter" },
      { label: "That’s all I needed.", next: "end" },
    ],
  },
  letter: {
    id: "letter",
    line: "Leave the letter on the desk. I will read it here. Nothing is sent.",
    letter: true,
    choices: [{ label: "That’s all.", next: "end" }],
  },
  end: {
    id: "end",
    line: "The desk will be here. Come back when the light changes.",
    choices: [{ label: "Start again.", next: "start" }],
  },
}
