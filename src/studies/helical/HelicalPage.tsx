import { useEffect, useMemo, useState } from "react"
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/archivo-black"
import { works, type Work } from "./works"
import "./HelicalPage.css"

function wrap(index: number, delta: number) {
  const count = works.length
  return (index + delta + count) % count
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
      <span className="helical-spine" aria-hidden="true">
        Helical
      </span>
      <div className="helical-sleeve-face">
        <p className="helical-sleeve-mark">Helical Signal</p>
        <p className="helical-sleeve-cat">
          {work.catalog} · {work.year}
        </p>
        <h2>{work.title}</h2>
        <p className="helical-sleeve-kind">{work.kind}</p>
        <span className="helical-sleeve-band" />
        <p className="helical-sleeve-year">{work.runtime}</p>
      </div>
    </article>
  )
}

function Frame({ work }: { work: Work }) {
  return (
    <div className={`helical-frame is-${work.variant}`} aria-hidden="true">
      <span className="helical-frame-scan" />
    </div>
  )
}

function Reel() {
  const [index, setIndex] = useState(0)
  const navigate = useNavigate()
  const current = works[index]
  const order = useMemo(
    () => [
      { work: works[wrap(index, -1)], place: "prev" as const },
      { work: current, place: "current" as const },
      { work: works[wrap(index, 1)], place: "next" as const },
    ],
    [index, current],
  )

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") setIndex((value) => wrap(value, -1))
      if (event.key === "ArrowRight") setIndex((value) => wrap(value, 1))
      if (event.key === "Enter") navigate(`/helical/work/${works[index].slug}`)
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [index, navigate])

  return (
    <section className="helical-reel" aria-label="Work reel">
      <div className="helical-row">
        {order.map(({ work, place }) => (
          <button
            key={work.slug + place}
            className={`helical-slot is-${place}`}
            type="button"
            onClick={() => {
              if (place === "prev") setIndex((value) => wrap(value, -1))
              if (place === "next") setIndex((value) => wrap(value, 1))
              if (place === "current") navigate(`/helical/work/${work.slug}`)
            }}
            aria-label={
              place === "current"
                ? `Open ${work.title}`
                : `Show ${work.title}`
            }
          >
            <Sleeve work={work} active={place === "current"} />
          </button>
        ))}
      </div>
      <div className="helical-caption">
        <p className="helical-caption-title">{current.title}</p>
        <p className="helical-caption-line">{current.line}</p>
        <p className="helical-caption-kind">
          {current.kind} · {current.year}
        </p>
      </div>
      <p className="helical-hint">Use the left and right keys. Press Enter to open the centre work.</p>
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
    <article className="helical-copy">
      <p className="helical-kicker">Profile</p>
      <h1>Reed Holm</h1>
      <p>
        A motion practice that treats analog signal as a material. Titles,
        short reels, and picture that is allowed to drift.
      </p>
      <p>
        The work is invented for this study. It is not a substitute for another
        designer’s reel.
      </p>
    </article>
  )
}

function BulletinPage() {
  return (
    <article className="helical-copy">
      <p className="helical-kicker">Bulletin</p>
      <h1>Notes from the deck.</h1>
      <p>2026.03 — Hold Tone locked as a one-minute title.</p>
      <p>2025.11 — Snow Pack shown as a silent loop.</p>
      <p>2025.04 — Spliced cut on a borrowed bench.</p>
    </article>
  )
}

function ContactPage() {
  return (
    <article className="helical-copy">
      <p className="helical-kicker">Contact</p>
      <h1>Leave a signal.</h1>
      <p>
        This is a learning recreation. There is no inbox behind this page, and
        no form to submit.
      </p>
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
              <Link to="/helical">Home</Link>
              <Clock />
            </div>
            <Link className="helical-wordmark" to="/helical">
              Helical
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
