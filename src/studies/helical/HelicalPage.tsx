import { useEffect, useRef, useState } from "react"
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/archivo-black"
import { works, type Work } from "./works"
import holdToneSrc from "./assets/hold-tone.jpg"
import snowPackSrc from "./assets/snow-pack.jpg"
import splicedSrc from "./assets/spliced.jpg"
import syncPulseSrc from "./assets/sync-pulse.jpg"
import afterHoursSrc from "./assets/after-hours.jpg"
import "./HelicalPage.css"

const sleeveStills: Record<Work["slug"], string> = {
  "hold-tone": holdToneSrc,
  "snow-pack": snowPackSrc,
  spliced: splicedSrc,
  "sync-pulse": syncPulseSrc,
  "after-hours": afterHoursSrc,
}

function wrap(index: number, delta: number) {
  const count = works.length
  return (index + delta + count) % count
}

function offsetOf(index: number, current: number) {
  const count = works.length
  let offset = (index - current) % count
  if (offset > count / 2) offset -= count
  if (offset < -count / 2) offset += count
  return offset
}

function SleeveArt({ work }: { work: Work }) {
  return (
    <div className={`helical-art is-${work.variant}`} aria-hidden="true">
      <img className="helical-art-photo" src={sleeveStills[work.slug]} alt="" />
    </div>
  )
}

function Sleeve({ work, active }: { work: Work; active: boolean }) {
  return (
    <article
      className={
        active
          ? `helical-sleeve is-active is-${work.variant}`
          : `helical-sleeve is-${work.variant}`
      }
      style={{
        background: work.sleeve,
        color: work.ink,
        ["--band" as string]: work.band,
      }}
    >
      <div className="helical-sleeve-face">
        <p className="helical-sleeve-mark">Helical Tape</p>
        <SleeveArt work={work} />
        <h2>{work.title}</h2>
        <span className="helical-sleeve-band" />
        <div className="helical-sleeve-meta">
          <span className="helical-badge">Tape</span>
          <span>{work.year}</span>
          <span className="helical-stamp" aria-hidden="true">
            H
          </span>
        </div>
      </div>
    </article>
  )
}

function Frame({ work }: { work: Work }) {
  return (
    <div className={`helical-frame is-${work.variant}`} aria-hidden="true">
      <SleeveArt work={work} />
      <span className="helical-frame-scan" />
    </div>
  )
}

function Reel() {
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()
  const current = works[index]
  const lock = useRef(0)
  const startX = useRef<number | null>(null)
  const swiped = useRef(false)
  const rootRef = useRef<HTMLElement>(null)

  const step = (dir: number) => {
    const now = Date.now()
    if (now - lock.current < 300) return
    lock.current = now
    setIndex((value) => wrap(value, dir))
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") step(-1)
      if (event.key === "ArrowRight") step(1)
      if (event.key === "Enter") navigate(`/helical/work/${works[index].slug}`)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, navigate])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const onWheel = (event: WheelEvent) => {
      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY
      if (Math.abs(delta) < 8) return
      event.preventDefault()
      step(delta > 0 ? 1 : -1)
    }
    root.addEventListener("wheel", onWheel, { passive: false })
    return () => root.removeEventListener("wheel", onWheel)
  }, [])

  return (
    <section
      ref={rootRef}
      className="helical-reel"
      aria-label="Work reel"
      onPointerDown={(event) => {
        swiped.current = false
        startX.current = event.clientX
      }}
      onPointerUp={(event) => {
        if (startX.current == null) return
        const dx = event.clientX - startX.current
        startX.current = null
        if (dx > 42) {
          swiped.current = true
          step(-1)
        } else if (dx < -42) {
          swiped.current = true
          step(1)
        }
      }}
      onPointerCancel={() => {
        startX.current = null
      }}
    >
      <div className="helical-row">
        {works.map((work, workIndex) => {
          const offset = offsetOf(workIndex, index)
          const place =
            offset === 0 ? "current" : offset < 0 ? "prev" : "next"
          return (
            <button
              key={work.slug}
              className={`helical-slot is-offset-${offset}`}
              type="button"
              onClick={() => {
                if (swiped.current) return
                if (offset === 0) navigate(`/helical/work/${work.slug}`)
                else setIndex(workIndex)
              }}
              aria-label={
                offset === 0 ? `Open ${work.title}` : `Show ${work.title}`
              }
            >
              <Sleeve work={work} active={place === "current"} />
            </button>
          )
        })}
      </div>
      <div className="helical-caption">
        <p className="helical-caption-title">{current.title}</p>
        <p className="helical-caption-line">{current.line}</p>
        <p className="helical-caption-kind">
          {current.kind} · {current.year}
        </p>
      </div>
    </section>
  )
}

function WorkPage() {
  const { slug } = useParams()
  const work = works.find((item) => item.slug === slug) ?? works[0]
  return (
    <article className="helical-work">
      <div className="helical-work-media">
        <Sleeve work={work} active />
        <Frame work={work} />
      </div>
      <div className="helical-work-copy">
        <p className="helical-kicker">
          {work.catalog} · {work.kind} · {work.runtime}
        </p>
        <h1>{work.title}</h1>
        <p>{work.body}</p>
        <p>{work.note}</p>
        <Link to="/helical">Back to the reel</Link>
      </div>
    </article>
  )
}

function ProfilePage() {
  return (
    <article className="helical-copy helical-profile">
      <p className="helical-kicker">Profile</p>
      <h1>Reed Holm</h1>
      <p className="helical-profile-role">
        A motion practice that treats analog signal as a material.
      </p>
      <p>
        Titles, short reels, and picture that is allowed to drift. The deck
        stays on after the room goes quiet.
      </p>
      <p>
        The work is cut from hold tones, grain, and the interval between two
        clicks.
      </p>
      <ul className="helical-profile-reel">
        {works.map((work) => (
          <li key={work.slug}>
            <span>{work.catalog}</span>
            <strong>{work.title}</strong>
            <em>{work.year}</em>
            <span>{work.kind}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

function BulletinPage() {
  return (
    <article className="helical-copy helical-interior">
      <p className="helical-kicker">Bulletin</p>
      <h1>Notes from the deck.</h1>
      <p className="helical-lede">
        The deck stays on after the room goes quiet.
      </p>
      <ol className="helical-rule-list">
        <li>
          <span>2026.03</span>
          Hold Tone locked as a one-minute title.
        </li>
        <li>
          <span>2025.11</span>
          Snow Pack shown as a silent loop.
        </li>
        <li>
          <span>2025.04</span>
          Spliced cut on a borrowed bench.
        </li>
      </ol>
    </article>
  )
}

function ContactPage() {
  return (
    <article className="helical-copy helical-interior">
      <p className="helical-kicker">Contact</p>
      <h1>Leave a signal.</h1>
      <p className="helical-lede">The desk keeps a paper pad for notes.</p>
      <dl className="helical-facts">
        <div>
          <dt>The desk</dt>
          <dd>A paper pad for notes</dd>
        </div>
        <div>
          <dt>Mail</dt>
          <dd>This room does not take mail</dd>
        </div>
        <div>
          <dt>Entered here</dt>
          <dd>Nothing is sent</dd>
        </div>
      </dl>
      <p className="helical-note">Nothing entered here is sent.</p>
    </article>
  )
}

function Clock() {
  const [now, setNow] = useState("00:00:00")
  useEffect(() => {
    const tick = () => {
      const date = new Date()
      setNow(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Shanghai",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hourCycle: "h23",
        }).format(date),
      )
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return <span className="helical-clock">{now}</span>
}

export function HelicalPage() {
  return (
    <div className="helical">
      <div className="helical-bezel">
        <div className="helical-glass">
          <header className="helical-bar">
            <div className="helical-bar-left">
              <Link to="/helical">
                <span className="helical-home-dot" aria-hidden="true" />
                Home
              </Link>
              <Clock />
            </div>
            <Link className="helical-wordmark" to="/helical">
              <span className="helical-ident" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <span className="helical-word">
                Helical
                <em>Year 2026</em>
              </span>
            </Link>
            <nav>
              <Link to="/helical/profile">Profile</Link>
              <Link to="/helical/bulletin">Bulletin</Link>
              <Link to="/helical/contact">Contact</Link>
            </nav>
          </header>
          <Routes>
            <Route index element={<Reel />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="bulletin" element={<BulletinPage />} />
            <Route path="contact" element={<ContactPage />} />
            <Route path="work/:slug" element={<WorkPage />} />
          </Routes>
          <footer className="helical-feet">
            <span>Sync [on]</span>
            <span>Track hold</span>
            <Link to="/">Site Recreations</Link>
          </footer>
        </div>
      </div>
    </div>
  )
}
