import { useEffect, useMemo, useState } from "react"
import { Link, Navigate, Route, Routes, useParams } from "react-router-dom"
import { jars, type Jar } from "./pantry"
import "./BrumaPage.css"

function wrap(index: number, delta: number) {
  const count = jars.length
  return (index + delta + count) % count
}

function JarCard({ jar, place }: { jar: Jar; place: "prev" | "current" | "next" | "edge" }) {
  return (
    <article
      className={`bruma-jar is-${place}`}
      data-slug={jar.slug}
      style={{
        ["--fill" as string]: jar.fill,
        ["--label" as string]: jar.label,
        ["--ink" as string]: jar.ink,
        ["--band" as string]: jar.band,
      }}
    >
      <span className="bruma-lid" aria-hidden="true">
        <span className="bruma-lid-top" />
        <span className="bruma-lid-wall" />
      </span>
      <span className="bruma-neck" aria-hidden="true" />
      <span className="bruma-glass">
        <span className="bruma-fill" />
        <span className="bruma-chunks" aria-hidden="true" />
        <span className="bruma-label">
          <small>Bruma Yard</small>
          <strong>{jar.name}</strong>
          <em>{jar.kind}</em>
        </span>
        <span className="bruma-shine" aria-hidden="true" />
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

  return (
    <div className="bruma-home">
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
        <p>
          Bruma Yard keeps a small pantry on a west-facing slope. The figs,
          olives, and quince go into the jars in season.
        </p>
        <p>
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
      <p>
        The figs go into the pan late in the day. The olives rest in oil. The
        quince is cut when the kitchen starts to smell of it.
      </p>
    </article>
  )
}

function Visit() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">Visit</p>
      <h1>The slope in season.</h1>
      <p>
        The yard is open in season, by letter. There is no ticket to buy, and
        no booking behind this page.
      </p>
    </article>
  )
}

function About() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">The yard</p>
      <h1>A west-facing hillside, invented for the work.</h1>
      <p>
        Bruma Yard keeps figs, olives, quince, and herbs on a west-facing
        hillside. The climate and the family live only in this story.
      </p>
    </article>
  )
}

function Letter() {
  return (
    <article className="bruma-page">
      <p className="bruma-kicker">A letter</p>
      <h1>Write to the yard.</h1>
      <p>
        Write to the yard if you want a jar later. This room does not take
        orders, and nothing entered here is sent.
      </p>
    </article>
  )
}

export function BrumaPage() {
  const [menu, setMenu] = useState(false)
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
