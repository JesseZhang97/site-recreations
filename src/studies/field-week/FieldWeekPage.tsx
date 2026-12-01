import { useEffect, useRef, useState } from "react"
import { Link, Route, Routes } from "react-router-dom"
import "@fontsource/bricolage-grotesque/700.css"
import "@fontsource/bricolage-grotesque/800.css"
import { PortraitDrawing, ValleyDrawing } from "./drawings"
import { people, type Person } from "./people"
import { gsap, useStudioLenis, useStudioScroll } from "../studioMotion"
import "./FieldWeekPage.css"

function Clock() {
  const [now, setNow] = useState("00:00")
  useEffect(() => {
    const tick = () => {
      setNow(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Shanghai",
          hour: "2-digit",
          minute: "2-digit",
          hourCycle: "h23",
        }).format(new Date()),
      )
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return <span>{now}</span>
}

function PixelField({ className = "" }: { className?: string }) {
  const soft = className.includes("fw-grid-soft")
  const cells = Array.from({ length: 40 * 28 }, (_, i) => {
    const col = i % 40
    const row = Math.floor(i / 40)
    return (Math.sin(col * 1.7 + row * 0.9) + Math.cos(col * 0.4 - row * 1.3) + 2) / 4
  })
  return (
    <div className={`fw-grid ${className}`.trim()} aria-hidden="true">
      {cells.map((n, i) => {
        const color = soft
          ? n < 0.4
            ? "#e8ecdc"
            : n < 0.7
              ? "#c8d6b0"
              : "#9cb878"
          : n > 0.92
            ? "#c4a06a"
            : n < 0.26
              ? "#101810"
              : n < 0.48
                ? "#243828"
                : n < 0.7
                  ? "#5a7a38"
                  : n < 0.86
                    ? "#8aaa50"
                    : "#d4e06a"
        return <span key={i} style={{ background: color, animationDelay: `${(i % 17) * 0.18}s` }} />
      })}
    </div>
  )
}

function Portrait({ person, index }: { person: Person; index: string }) {
  return (
    <figure
      className={`fw-portrait is-${person.slug}`}
      style={{
        ["--ground" as string]: person.ground,
        ["--ink" as string]: person.ink,
        ["--shirt" as string]: person.shirt,
      }}
    >
      <div className="fw-draw" aria-hidden="true">
        <PortraitDrawing person={person} />
      </div>
      <figcaption>
        {index} {person.name}
      </figcaption>
    </figure>
  )
}

function Home() {
  const rootRef = useRef<HTMLDivElement>(null)

  useStudioScroll(rootRef, () => {
    gsap.fromTo(
      ".fw-share h2, .fw-share-copy",
      { y: 28, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".fw-share",
          start: "top 82%",
          end: "top 50%",
          scrub: 0.5,
        },
      },
    )
    gsap.fromTo(
      ".fw-valley",
      { y: 36 },
      {
        y: 0,
        ease: "none",
        scrollTrigger: {
          trigger: ".fw-share",
          start: "top 85%",
          end: "top 45%",
          scrub: 0.6,
        },
      },
    )
  }, [])

  return (
    <div ref={rootRef} className="fw-home">
      <section className="fw-split">
        <div className="fw-mosaic">
          <PixelField />
          <Portrait person={people[0]} index="01" />
          <Portrait person={people[1]} index="02" />
          <Portrait person={people[2]} index="03" />
          <div className="fw-lede">
            <p>12–14 June · Westfen</p>
            <p>A three-day gathering for observational drawing, in a river valley by the bend.</p>
          </div>
        </div>
        <div className="fw-title-pane">
          <PixelField className="fw-grid-soft" />
          <div className="fw-title-lockup">
            <h1>
              Field Week
              <span>by the bend</span>
            </h1>
            <p className="fw-year">(©26)</p>
          </div>
          <Portrait person={people[3]} index="04" />
        </div>
      </section>

      <section className="fw-share">
        <h2>
          <span>Look and draw</span>
          <span>along (the bend)</span>
        </h2>
        <div className="fw-share-body">
          <div className="fw-valley" aria-hidden="true">
            <ValleyDrawing />
          </div>
          <div className="fw-share-copy">
            <p className="fw-kicker">Three days</p>
            <p>
              Field Week is a small gathering for people who draw what is in front
              of them: a path, a tree, a neighbour on a break. The week is held
              in Westfen. There is no signup and no payment on this site.
            </p>
          </div>
        </div>
      </section>
    </div>
  )
}

function Gallery() {
  return (
    <article className="fw-page">
      <p className="fw-kicker">Drawings</p>
      <h1>Work from the week.</h1>
      <div className="fw-gallery-row">
        {people.map((person, index) => (
          <Portrait key={person.slug} person={person} index={String(index + 1).padStart(2, "0")} />
        ))}
      </div>
      <ul className="fw-list">
        {people.map((person) => (
          <li key={person.slug}>
            <strong>{person.name}</strong>
            <span>{person.note}</span>
          </li>
        ))}
      </ul>
    </article>
  )
}

function About() {
  return (
    <article className="fw-page fw-about">
      <header className="fw-about-head">
        <p className="fw-kicker">About</p>
        <h1>A river valley, drawn from observation.</h1>
      </header>
      <p className="fw-about-lede">
        Field Week is a three-day gathering for observational drawing, in a
        river valley by the bend.
      </p>
      <dl className="fw-about-facts">
        <div>
          <dt>When</dt>
          <dd>12–14 June</dd>
        </div>
        <div>
          <dt>Place</dt>
          <dd>Westfen</dd>
        </div>
        <div>
          <dt>The week</dt>
          <dd>Three days</dd>
        </div>
        <div>
          <dt>On this site</dt>
          <dd>No signup and no payment</dd>
        </div>
      </dl>
      <section className="fw-about-follow">
        <h2>Look and draw along<br />(the bend)</h2>
        <p>
          People come to draw what is in front of them: a path, a tree, a
          neighbour on a break. The week is held in Westfen. There is no
          signup and no payment on this site.
        </p>
      </section>
    </article>
  )
}

export function FieldWeekPage() {
  useStudioLenis()
  return (
    <div className="fw">
      <header className="fw-bar">
        <div className="fw-bar-left">
          <Link className="fw-wordmark" to="/field-week">
            <span className="fw-mark" aria-hidden="true">
              <i /><i /><i /><i />
            </span>
            Field Week
          </Link>
          <p className="fw-place">
            Westfen
            <Clock />
          </p>
        </div>
        <nav>
          <Link to="/field-week/gallery">01 Gallery</Link>
          <Link to="/field-week/about">02 About</Link>
        </nav>
      </header>
      <Routes>
        <Route index element={<Home />} />
        <Route path="gallery" element={<Gallery />} />
        <Route path="about" element={<About />} />
      </Routes>
      <footer className="fw-feet">
        <Link to="/">Site Recreations</Link>
      </footer>
    </div>
  )
}
