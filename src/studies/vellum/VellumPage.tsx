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

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

function smoothstep(t: number) {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

function smootherstep(t: number) {
  const x = clamp(t)
  return x * x * x * (x * (x * 6 - 15) + 10)
}

function rangeOpacity(progress: number, from: number, peak: number, to: number) {
  if (progress <= from || progress >= to) return 0
  const inDur = Math.max(0.001, peak - from)
  const outDur = Math.max(0.001, to - peak)
  const holdIn = inDur * 0.08
  const holdOut = outDur * 0.06
  if (progress < peak - holdIn) {
    return smoothstep((progress - from) / Math.max(0.001, inDur - holdIn))
  }
  if (progress <= peak + holdOut) return 1
  return 1 - smoothstep((progress - (peak + holdOut)) / Math.max(0.001, outDur - holdOut))
}

function cardOpacity(progress: number, from: number, to: number) {
  if (progress <= from || progress >= to) return 0
  const fade = Math.min(0.10, Math.max(0.001, (to - from) * 0.32))
  if (progress < from + fade) return smoothstep((progress - from) / fade)
  if (progress > to - fade) return 1 - smoothstep((progress - (to - fade)) / fade)
  return 1
}

function fadeIn(progress: number, from: number, to: number) {
  if (progress <= from) return 0
  if (progress >= to) return 1
  return smoothstep((progress - from) / Math.max(0.001, to - from))
}

export function VellumPage() {
  const [progress, setProgress] = useState(0)
  const reduced = useMemo(
    () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    [],
  )

  useEffect(() => {
    document.documentElement.classList.add("is-vellum")
    let raf = 0
    const measure = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight
      setProgress(max > 0 ? window.scrollY / max : 0)
    }
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        measure()
      })
    }
    measure()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      document.documentElement.classList.remove("is-vellum")
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  const p = reduced ? 0.14 : progress
  const intro = reduced ? 0 : 1 - fadeIn(p, 0, 0.10)
  const hero = rangeOpacity(p, 0.04, 0.11, 0.26)
  const close = reduced ? 0 : fadeIn(p, 0.934, 0.982)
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
        <div className="vl-frames" id="desk" aria-hidden="true">
          {frames.map((frame) => {
            const opacity = reduced && frame.id === "room" ? 1 : rangeOpacity(p, frame.from, frame.peak, frame.to)
            const t = smootherstep((p - frame.from) / Math.max(0.001, frame.to - frame.from))
            const transform = reduced
              ? undefined
              : `translate(${lerp(frame.x[0], frame.x[1], t)}%, ${lerp(frame.y[0], frame.y[1], t)}%) scale(${lerp(frame.scale[0], frame.scale[1], t)})`
            return (
              <div key={frame.id} className="vl-frame" style={{ opacity }}>
                <img
                  src={sources[frame.src]}
                  alt=""
                  style={{ transform, transformOrigin: frame.origin }}
                />
              </div>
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
