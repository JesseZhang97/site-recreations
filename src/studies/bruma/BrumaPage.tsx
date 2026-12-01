import { useEffect, useMemo, useRef, useState } from "react"
import { Link, Navigate, Route, Routes, useParams } from "react-router-dom"
import { jars, type Jar } from "./pantry"
import { gsap, useStudioLenis, useStudioScroll } from "../studioMotion"
import lateFig from "./assets/late-fig.jpg"
import slopeOlive from "./assets/slope-olive.jpg"
import westQuince from "./assets/west-quince.jpg"
import hillFennel from "./assets/hill-fennel.jpg"
import darkPlum from "./assets/dark-plum.jpg"
import "./BrumaPage.css"

const jarStills: Record<string, string> = {
  "late-fig": lateFig,
  "slope-olive": slopeOlive,
  "west-quince": westQuince,
  "hill-fennel": hillFennel,
  "dark-plum": darkPlum,
}

function wrap(index: number, delta: number) {
  const count = jars.length
  return (index + delta + count) % count
}

function JarCard({ jar, place }: { jar: Jar; place: "prev" | "current" | "next" | "edge" }) {
  return (
    <article className={`bruma-jar is-${place}`} data-slug={jar.slug}>
      <img className="bruma-jar-art" src={jarStills[jar.slug]} alt="" />
      <span className="bruma-label">
        <small>Bruma Yard</small>
        <strong>{jar.name}</strong>
        <em>{jar.kind}</em>
      </span>
    </article>
  )
}

function Mark() {
  return (
    <Link className="bruma-mark" to="/bruma">
      <span className="bruma-leaf" aria-hidden="true" />
      <span className="bruma-mark-name">Bruma</span>
      <span className="bruma-mark-yard">Yard</span>
    </Link>
  )
}

function Menu({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null
  return (
    <div className="bruma-menu">
      <button className="bruma-menu-close" type="button" onClick={onClose}>
        Close
      </button>
      <nav>
        <Link to="/bruma" onClick={onClose}>
          The slope
        </Link>
        <Link to="/bruma/pantry" onClick={onClose}>
          Pantry
        </Link>
        <Link to="/bruma/making" onClick={onClose}>
          Making
        </Link>
        <Link to="/bruma/visit" onClick={onClose}>
          Visit
        </Link>
        <Link to="/bruma/about" onClick={onClose}>
          The yard
        </Link>
        <Link to="/bruma/contact" onClick={onClose}>
          Letter
        </Link>
      </nav>
    </div>
  )
}

function Home() {
  const rootRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const current = jars[index]
  const order = useMemo(
    () => [
      { jar: jars[wrap(index, -2)], place: "edge" as const },
      { jar: jars[wrap(index, -1)], place: "prev" as const },
      { jar: current, place: "current" as const },
      { jar: jars[wrap(index, 1)], place: "next" as const },
      { jar: jars[wrap(index, 2)], place: "edge" as const },
    ],
    [index, current],
  )

  useEffect(() => {
    const onScroll = () => {
      const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
      const progress = Math.min(Math.max(window.scrollY / Math.min(max, window.innerHeight * 2.2), 0), 0.999)
      setIndex(Math.floor(progress * jars.length) % jars.length)
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useStudioScroll(rootRef, () => {
    gsap.fromTo(
      ".bruma-story .bruma-kicker, .bruma-story h1, .bruma-story .bruma-lede, .bruma-story .bruma-facts, .bruma-story .bruma-follow",
      { y: 32, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        stagger: 0.12,
        ease: "none",
        scrollTrigger: {
          trigger: ".bruma-story",
          start: "top 82%",
          end: "top 48%",
          scrub: 0.55,
        },
      },
    )
  }, [])

  return (
    <div ref={rootRef} className="bruma-home">
      <section className="bruma-hero">
        <div className="bruma-shape" aria-hidden="true">
          <p>Keep. We tend.</p>
        </div>
        <div className="bruma-row">
          {order.map(({ jar, place }) => (
            <Link
              key={`${jar.slug}-${place}`}
              className="bruma-slot"
              to={`/bruma/pantry/${jar.slug}`}
              aria-label={place === "current" ? `Open ${jar.name}` : jar.name}
            >
              <JarCard jar={jar} place={place} />
            </Link>
          ))}
        </div>
        <p className="bruma-scroll">Scroll to discover</p>
      </section>
      <div className="bruma-spacer" aria-hidden="true" />
      <section className="bruma-story">
        <p className="bruma-kicker">The west slope</p>
        <h1>Figs and olives, kept in a small yard.</h1>
        <p className="bruma-lede">
          Bruma Yard keeps a small pantry on a west-facing slope. The figs,
          olives, and quince go into the jars in season.
        </p>
        <dl className="bruma-facts">
          <div>
            <dt>The fruit</dt>
            <dd>Figs, olives, and quince</dd>
          </div>
          <div>
            <dt>The slope</dt>
            <dd>West-facing, in season</dd>
          </div>
          <div>
            <dt>The pantry</dt>
            <dd>Kept in the jars</dd>
          </div>
        </dl>
        <p className="bruma-follow">
          {current.name}: {current.line}
        </p>
      </section>
    </div>
  )
}

function Pantry() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">The pantry</p>
      <h1>What we keep.</h1>
      <p className="bruma-lede">Figs, olives, quince, and herbs from the west slope.</p>
      <ul className="bruma-pantry-list">
        {jars.map((jar) => (
          <li key={jar.slug}>
            <Link to={`/bruma/pantry/${jar.slug}`}>
              <span>{jar.name}</span>
              <span>{jar.kind}</span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  )
}

function JarPage() {
  const { slug } = useParams()
  const jar = jars.find((item) => item.slug === slug)
  if (!jar) return <Navigate to="/bruma/pantry" replace />
  return (
    <article className="bruma-page bruma-jar-page">
      <JarCard jar={jar} place="current" />
      <div>
        <p className="bruma-kicker">{jar.kind}</p>
        <h1>{jar.name}</h1>
        <p>{jar.line}</p>
        <p>{jar.body}</p>
        <p>
          <Link to="/bruma/pantry">All jars</Link>
        </p>
      </div>
    </article>
  )
}

function Making() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">Making</p>
      <h1>How the fruit is kept.</h1>
      <p className="bruma-lede">The figs go into the pan late in the day.</p>
      <dl className="bruma-facts">
        <div>
          <dt>Figs</dt>
          <dd>Into the pan late in the day</dd>
        </div>
        <div>
          <dt>Olives</dt>
          <dd>Rest in oil</dd>
        </div>
        <div>
          <dt>Quince</dt>
          <dd>Cut when the kitchen smells of it</dd>
        </div>
      </dl>
    </article>
  )
}

function Visit() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">Visit</p>
      <h1>The slope in season.</h1>
      <p className="bruma-lede">The yard is open in season, by letter.</p>
      <dl className="bruma-facts">
        <div>
          <dt>The yard</dt>
          <dd>Open in season</dd>
        </div>
        <div>
          <dt>A ticket</dt>
          <dd>There is no ticket to buy</dd>
        </div>
        <div>
          <dt>A booking</dt>
          <dd>No booking behind this page</dd>
        </div>
      </dl>
    </article>
  )
}

function About() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">The yard</p>
      <h1>A west-facing hillside, invented for the work.</h1>
      <p className="bruma-lede">
        Bruma Yard keeps figs, olives, quince, and herbs on a west-facing hillside.
      </p>
      <dl className="bruma-facts">
        <div>
          <dt>The slope</dt>
          <dd>West-facing</dd>
        </div>
        <div>
          <dt>The pantry</dt>
          <dd>Figs, olives, quince, herbs</dd>
        </div>
        <div>
          <dt>The climate</dt>
          <dd>Lives only in this story</dd>
        </div>
      </dl>
    </article>
  )
}

function Letter() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">A letter</p>
      <h1>Write to the yard.</h1>
      <p className="bruma-lede">Write to the yard if you want a jar later.</p>
      <dl className="bruma-facts">
        <div>
          <dt>Orders</dt>
          <dd>This room does not take them</dd>
        </div>
        <div>
          <dt>The form</dt>
          <dd>Nothing entered here is sent</dd>
        </div>
        <div>
          <dt>The yard</dt>
          <dd>A letter, not a checkout</dd>
        </div>
      </dl>
    </article>
  )
}

export function BrumaPage() {
  const [menu, setMenu] = useState(false)
  useStudioLenis()
  return (
    <div className="bruma">
      <header className="bruma-bar">
        <p className="bruma-lang">EN</p>
        <Mark />
        <button className="bruma-menu-btn" type="button" onClick={() => setMenu(true)}>
          Menu
        </button>
      </header>
      <Menu open={menu} onClose={() => setMenu(false)} />
      <Routes>
        <Route index element={<Home />} />
        <Route path="pantry" element={<Pantry />} />
        <Route path="pantry/:slug" element={<JarPage />} />
        <Route path="making" element={<Making />} />
        <Route path="visit" element={<Visit />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Letter />} />
      </Routes>
      <footer className="bruma-feet">
        <Link to="/">Site Recreations</Link>
      </footer>
    </div>
  )
}
