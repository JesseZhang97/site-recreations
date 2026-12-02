import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import Lenis from "lenis"
import "lenis/dist/lenis.css"
import "@fontsource-variable/source-sans-3/wght.css"
import "@fontsource-variable/source-serif-4/wght.css"
import roomSrc from "./assets/room.jpg"
import middeskSrc from "./assets/middesk.jpg"
import stepdeskSrc from "./assets/stepdesk.jpg"
import neardeskSrc from "./assets/neardesk.jpg"
import deskSrc from "./assets/desk.jpg"
import floorSrc from "./assets/floor.jpg"
import midplanSrc from "./assets/midplan.jpg"
import eaveplanSrc from "./assets/eaveplan.jpg"
import riseplanSrc from "./assets/riseplan.jpg"
import planSrc from "./assets/plan.jpg"
import massingSrc from "./assets/massing.jpg"
import roomsSrc from "./assets/rooms.jpg"
import midmarkSrc from "./assets/midmark.jpg"
import lidmarkSrc from "./assets/lidmark.jpg"
import roofmarkSrc from "./assets/roofmark.jpg"
import markSrc from "./assets/mark.jpg"
import pullSrc from "./assets/pull.jpg"
import midtableSrc from "./assets/midtable.jpg"
import widentableSrc from "./assets/widentable.jpg"
import tableSrc from "./assets/table.jpg"
import { LongTake } from "./LongTake"
import { cards } from "./beats"
import { cardOpacity, fadeIn, frameOpacity, rangeOpacity } from "./longTakePath"
import "./VellumPage.css"

const sources: Record<string, string> = {
  room: roomSrc,
  middesk: middeskSrc,
  stepdesk: stepdeskSrc,
  neardesk: neardeskSrc,
  desk: deskSrc,
  floor: floorSrc,
  midplan: midplanSrc,
  eaveplan: eaveplanSrc,
  riseplan: riseplanSrc,
  plan: planSrc,
  massing: massingSrc,
  rooms: roomsSrc,
  midmark: midmarkSrc,
  lidmark: lidmarkSrc,
  roofmark: roofmarkSrc,
  mark: markSrc,
  pull: pullSrc,
  midtable: midtableSrc,
  widentable: widentableSrc,
  table: tableSrc,
}

export function VellumPage() {
  const progressRef = useRef(0)
  const [progress, setProgress] = useState(0)
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  )

  useEffect(() => {
    document.documentElement.classList.add("is-vellum")
    if (reduced) {
      progressRef.current = 0.14
      setProgress(0.14)
      return () => {
        document.documentElement.classList.remove("is-vellum")
      }
    }

    const lenis = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      lerp: 0.075,
      wheelMultiplier: 0.9,
      anchors: false,
      respectReducedMotion: false,
    })
    const apply = () => {
      const next = lenis.progress
      progressRef.current = next
      setProgress(next)
    }
    const unsub = lenis.on("scroll", apply)
    apply()
    const onResize = () => lenis.resize()
    window.addEventListener("resize", onResize)
    return () => {
      document.documentElement.classList.remove("is-vellum")
      window.removeEventListener("resize", onResize)
      unsub()
      lenis.destroy()
    }
  }, [reduced])

  const p = reduced ? 0.14 : progress
  const intro = reduced ? 0 : 1 - fadeIn(p, 0, 0.1)
  const hero = rangeOpacity(p, 0.04, 0.11, 0.26)
  const close = reduced ? 0 : fadeIn(p, 0.934, 0.982)
  const stageOpacity = reduced ? 1 : frameOpacity(p)
  const gutterLead = 0.04
  const leftGutter = Math.max(
    0,
    ...cards
      .filter((card) => card.side === "left")
      .map((card) => cardOpacity(p, card.from - gutterLead, card.to + gutterLead)),
  )
  const rightGutter = Math.max(
    0,
    ...cards
      .filter((card) => card.side === "right")
      .map((card) => cardOpacity(p, card.from - gutterLead, card.to + gutterLead)),
  )
  const leftPad = 2.5 + leftGutter * 23.5
  const rightPad = 2.5 + rightGutter * 23.5
  const topPad = 5.5 + hero * 10.7
  const cardPad = Math.max(leftGutter, rightGutter) * 11

  return (
    <div className="vl">
      <header className="vl-bar">
        <a className="vl-mark" href="#top">
          <span className="vl-badge" aria-hidden="true">
            <i />
            <i />
          </span>
          Vellum
        </a>
        <nav>
          <a href="#desk">Desk</a>
          <a href="#notes">Notes</a>
        </nav>
        <Link className="vl-index" to="/">
          Site Recreations
        </Link>
      </header>

      <div
        className="vl-stage"
        id="top"
        style={{
          ["--vl-pad-top" as string]: `${topPad}rem`,
          ["--vl-pad-right" as string]: `${rightPad}rem`,
          ["--vl-pad-bottom" as string]: "2.2rem",
          ["--vl-pad-left" as string]: `${leftPad}rem`,
          ["--vl-pad-card" as string]: `${cardPad}rem`,
        }}
      >
        <div className="vl-paper" aria-hidden="true" />
        <div className="vl-intro" style={{ opacity: intro, pointerEvents: intro > 0.2 ? "auto" : "none" }}>
          <span className="vl-badge is-large" aria-hidden="true">
            <i />
            <i />
          </span>
        </div>
        <div className="vl-frames" id="desk" aria-hidden="true" style={{ opacity: stageOpacity }}>
          <div className="vl-frame">
            {reduced ? <img src={roomSrc} alt="" /> : <LongTake progress={progressRef} sources={sources} />}
          </div>
        </div>
        <section className="vl-hero" style={{ opacity: hero }}>
          <p className="vl-scribble">A drafting table</p>
          <h1>
            A long look
            <br />
            down the table.
          </h1>
          <p className="vl-scribble is-right">Not a brief</p>
        </section>
        {cards.map((card) => (
          <article
            key={card.id}
            className={"vl-card is-" + card.side}
            style={{ opacity: reduced ? 0 : cardOpacity(p, card.from, card.to) }}
          >
            <p className="vl-card-kicker">
              <span>{card.num}</span>
              {card.kicker}
            </p>
            <h2>{card.title}</h2>
            <p>{card.line}</p>
          </article>
        ))}
        <section className="vl-close" id="notes" style={{ opacity: close }}>
          <p className="vl-kicker">Notes</p>
          <h2>The table is the walk.</h2>
          <p>
            The room, the sheet, the open court, and the low model are the whole sequence.
          </p>
          <p>
            This study follows that look. The desk, the garden, and the words are our own.
          </p>
        </section>
        <p className="vl-xy" aria-hidden="true">
          <span>X {p.toFixed(2)}</span>
          <span>Y {p.toFixed(2)}</span>
        </p>
      </div>
      <div className="vl-scroll" aria-hidden="true" />
    </div>
  )
}
