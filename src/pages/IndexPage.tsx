import { useEffect, useRef } from "react"
import { Link } from "react-router-dom"
import "./IndexPage.css"

const studies = [
  {
    num: "01",
    name: "Ply",
    en: "A studio of layers, tools, and careful digital work.",
    zh: "分层工作室",
    to: "/ply",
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
    en: "Three days of observational portraits.",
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
  {
    num: "06",
    name: "Cinder Club",
    en: "A 1990s municipal-track capsule.",
    zh: "煤渣俱乐部",
    to: "/cinder-club",
  },
  {
    num: "07",
    name: "Brae House",
    en: "A hillside house, by day and by night.",
    zh: "坡地住宅",
    to: "/brae-house",
  },
  {
    num: "08",
    name: "Wren",
    en: "A desk attendant who answers in branches.",
    zh: "分支对话",
    to: "/wren",
  },
  {
    num: "09",
    name: "Clay Ward",
    en: "A stepped hillside you can walk as a map.",
    zh: "陶土街区",
    to: "/clay-ward",
  },
  {
    num: "10",
    name: "Count In",
    en: "A record room with a playable sequencer.",
    zh: "预备拍",
    to: "/count-in",
  },
  {
    num: "11",
    name: "Vellum",
    en: "A long look down a drafting table.",
    zh: "书桌长镜头",
    to: "/vellum",
  },
] as const

const alsoHere = [
  {
    name: "Record Wall",
    en: "A wall of records you can pull and play.",
    zh: "唱片墙",
    href: "/record-wall/",
  },
  {
    name: "KV",
    en: "A freight house told in type and film.",
    zh: "货运所",
    href: "/kv-freight/",
  },
  {
    name: "Gloop Studio",
    en: "A vinyl figure you can turn, switch, and buy.",
    zh: "艺术玩具",
    href: "/art-toys/",
  },
  {
    name: "LITHO",
    en: "An architecture studio told in type and light.",
    zh: "建筑视觉",
    href: "/archviz-studio/",
  },
  {
    name: "Qasr",
    en: "A desert retreat revealed by a moving lantern.",
    zh: "绿洲旅社",
    href: "/oasis-retreat/",
  },
  {
    name: "Savarra",
    en: "A lodge approached through hills and a slow dolly.",
    zh: "狩猎旅舍",
    href: "/safari-lodge/",
  },
  {
    name: "AERIS Sky Homes",
    en: "A recursive zoom through stacked sky residences.",
    zh: "空中居所",
    href: "/infinity-zoom/",
  },
  {
    name: "Fable — Five Rooms",
    en: "Five rooms packed into a jewel-case set.",
    zh: "五间房",
    href: "/box-set/",
  },
  {
    name: "Halden",
    en: "A ceramics row you can drag and turn in place.",
    zh: "陶作",
    href: "/ceramics-shop/",
  },
] as const

export function IndexPage() {
  const moreRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = moreRef.current
    if (!el) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    el.classList.add("is-pending")
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        el.classList.add("is-in")
        el.classList.remove("is-pending")
        io.disconnect()
      },
      { threshold: 0.18, rootMargin: "0px 0px -8% 0px" },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <main className="index">
      <section className="index-studies">
        <p className="index-mark">Site Recreations</p>
        <h1 className="index-title">Eleven studies after recent sites.</h1>
        <p className="index-lead">
          Each study follows the structure and interaction of its reference.
          Copy, brand, images, and type are our own.
        </p>
        <p className="index-note">
          Learning recreations, not impersonations or award entries.
        </p>
        <ol className="index-list">
          {studies.map((study, i) => (
            <li key={study.to} style={{ ["--i" as string]: i }}>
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
      </section>
      <section className="index-more" ref={moreRef}>
        <h2 className="index-sub">Also in this repository</h2>
        <ul className="index-list index-also">
          {alsoHere.map((item, i) => (
            <li key={item.href} style={{ ["--i" as string]: i }}>
              <a className="index-row" href={item.href}>
                <span className="index-num" aria-hidden="true" />
                <span className="index-name">
                  {item.name}
                  <span className="index-zh">{item.zh}</span>
                </span>
                <span className="index-en">{item.en}</span>
                <span className="index-enter">Enter</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </main>
  )
}
