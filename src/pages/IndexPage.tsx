import { Link } from "react-router-dom"
import "./IndexPage.css"

const studies = [
  {
    num: "01",
    name: "Reglet",
    en: "A season of typographic composition.",
    zh: "字体与构图",
    to: "/reglet",
  },
  {
    num: "02",
    name: "Twill",
    en: "Cloth mending tapes, with tear, roll, and stick.",
    zh: "布修胶带",
    to: "/twill",
  },
  {
    num: "03",
    name: "Bruma Yard",
    en: "Figs, olives, and a hillside pantry.",
    zh: "山坡果园",
    to: "/bruma",
  },
  {
    num: "04",
    name: "Field Week",
    en: "Three days of observational drawing.",
    zh: "写生周",
    to: "/field-week",
  },
  {
    num: "05",
    name: "Helical",
    en: "A motion reel in analog signal.",
    zh: "模拟信号作品集",
    to: "/helical",
  },
] as const

export function IndexPage() {
  return (
    <main className="index">
      <p className="index-mark">Site Recreations</p>
      <h1 className="index-title">Five studies after recent sites.</h1>
      <p className="index-lead">
        Each study follows the structure and interaction of its reference.
        Copy, brand, images, and type are our own. These are learning
        recreations, not impersonations, and not original award entries.
      </p>
      <ol className="index-list">
        {studies.map((study) => (
          <li key={study.to}>
            <Link className="index-row" to={study.to}>
              <span className="index-num">{study.num}</span>
              <span className="index-name">
                {study.name}
                <span className="index-zh">{study.zh}</span>
              </span>
              <span className="index-en">{study.en}</span>
              <span className="index-enter">Enter</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  )
}
