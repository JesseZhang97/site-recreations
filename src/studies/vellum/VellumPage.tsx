import { useEffect, useMemo, useState } from "react"
import { Link } from "react-router-dom"
import "@fontsource-variable/source-sans-3/wght.css"
import "@fontsource-variable/source-serif-4/wght.css"
import roomSrc from "./assets/room.jpg"
import deskSrc from "./assets/desk.jpg"
import floorSrc from "./assets/floor.jpg"
import planSrc from "./assets/plan.jpg"
import massingSrc from "./assets/massing.jpg"
import roomsSrc from "./assets/rooms.jpg"
import markSrc from "./assets/mark.jpg"
import tableSrc from "./assets/table.jpg"
import { cards, frames } from "./beats"
import "./VellumPage.css"

const sources: Record<string, string> = {
  room: roomSrc,
  desk: deskSrc,
  floor: floorSrc,
  plan: planSrc,
  massing: massingSrc,
  rooms: roomsSrc,
  mark: markSrc,
  table: tableSrc,
}

function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

function rangeOpacity(progress: number, from: number, peak: number, to: number) {
  if (progress <= from || progress >= to) return 0
  if (progress < peak) return (progress - from) / Math.max(0.001, peak - from)
  return 1 - (progress - peak) / Math.max(0.001, to - peak)
}

function cardOpacity(progress: number, from: number, to: number) {
  const mid = (from + to) / 2
  return rangeOpacity(progress, from, mid, to)
}

export function VellumPage() {
  const [progress, setProgress] = useState(0)
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  )

  useEffect(() => {
    document.documentElement.classList.add("is-vellum")
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => {
      document.documentElement.classList.remove("is-vellum")
      window.removeEventListener("scroll", onScroll)
    }
  }, [])

  const p = reduced ? 0.14 : progress
  const intro = reduced ? 0 : clamp(1 - p / 0.08)
  const hero = rangeOpacity(p, 0.04, 0.12, 0.26)
  const close = rangeOpacity(p, 0.95, 0.98, 1.15)
  const leftGutter = Math.max(
    0,
    ...cards.filter((card) => card.side === "left").map((card) => cardOpacity(p, card.from, card.to)),
  )
  const rightGutter = Math.max(
    0,
    ...cards.filter((card) => card.side === "right").map((card) => cardOpacity(p, card.from, card.to)),
  )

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

      <div className="vl-stage" id="top">
        <div className="vl-paper" aria-hidden="true" />
        <div className="vl-intro" style={{ opacity: intro, pointerEvents: intro > 0.2 ? "auto" : "none" }}>
          <span className="vl-badge is-large" aria-hidden="true">
            <i />
            <i />
          </span>
        </div>
        <div
          className="vl-frames"
          id="desk"
          aria-hidden="true"
          style={{
            paddingLeft: `${40 + (leftGutter > 0.05 ? 300 : 0) + leftGutter * 140}px`,
            paddingRight: `${40 + (rightGutter > 0.05 ? 300 : 0) + rightGutter * 140}px`,
          }}
        >
          {frames.map((frame) => {
            const opacity = reduced && frame.id === "room" ? 1 : rangeOpacity(p, frame.from, frame.peak, frame.to)
            return (
              <img
                key={frame.id}
                className="vl-frame"
                src={sources[frame.src]}
                alt=""
                style={{ opacity, transform: `scale(${1.04 - opacity * 0.04})` }}
              />
            )
          })}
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
