import { useRef, useState } from "react"
import { Link, Route, Routes } from "react-router-dom"
import "@fontsource/archivo-black/400.css"
import "@fontsource/bricolage-grotesque/700.css"
import "@fontsource/bricolage-grotesque/800.css"
import { DecadeDeck, PosterArt, RunnerBleed, StickerField } from "./CinderArt"
import { gsap, useStudioLenis, useStudioScroll } from "../studioMotion"
import "./CinderClubPage.css"

function Home() {
  const rootRef = useRef<HTMLDivElement>(null)

  useStudioScroll(rootRef, () => {
    gsap.fromTo(
      ".cc-poster",
      { y: 0, scale: 1 },
      {
        y: -64,
        scale: 0.94,
        ease: "none",
        scrollTrigger: {
          trigger: ".cc-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.55,
        },
      },
    )
    gsap.fromTo(
      ".cc-stickers",
      { y: 0 },
      {
        y: 72,
        ease: "none",
        scrollTrigger: {
          trigger: ".cc-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.7,
        },
      },
    )
    gsap.fromTo(
      ".cc-runner-art",
      { scale: 1.06 },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".cc-bleed",
          start: "top 92%",
          end: "top 18%",
          scrub: 0.6,
        },
      },
    )
    gsap.fromTo(
      ".cc-grid-marks",
      { y: 36 },
      {
        y: -24,
        ease: "none",
        scrollTrigger: {
          trigger: ".cc-grid-field",
          start: "top 90%",
          end: "bottom top",
          scrub: 0.7,
        },
      },
    )
    gsap.fromTo(
      ".cc-decade h1, .cc-decade .cc-kicker",
      { y: 40, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".cc-decade",
          start: "top 82%",
          end: "top 46%",
          scrub: 0.5,
        },
      },
    )
    gsap.fromTo(
      ".cc-deck-art",
      { x: 72, y: -28, opacity: 0 },
      {
        x: 0,
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".cc-decade",
          start: "top 78%",
          end: "top 42%",
          scrub: 0.55,
        },
      },
    )
    gsap.fromTo(
      ".cc-decade-bolt",
      { y: 24, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".cc-decade",
          start: "top 70%",
          end: "top 40%",
          scrub: 0.5,
        },
      },
    )
  }, [])

  return (
    <div ref={rootRef} className="cc-home">
      <section className="cc-hero">
        <StickerField />
        <div className="cc-poster">
          <PosterArt />
        </div>
      </section>

      <section className="cc-bleed" aria-hidden="true">
        <RunnerBleed />
      </section>

      <section className="cc-grid-field" aria-hidden="true">
        <svg className="cc-grid-marks" viewBox="0 0 1440 700">
          <circle cx="980" cy="320" r="58" fill="#111" />
          <circle cx="972" cy="306" r="58" fill="#f08a32" stroke="#111" strokeWidth="8" />
          <g fill="#111">
            <rect x="944" y="286" width="18" height="6" transform="rotate(28 953 289)" />
            <rect x="986" y="318" width="16" height="6" transform="rotate(-30 994 321)" />
            <rect x="960" y="336" width="14" height="5" transform="rotate(12 967 338)" />
            <rect x="1000" y="274" width="12" height="5" transform="rotate(50 1006 276)" />
          </g>
          <path d="M430 470 470 510M470 470 430 510" fill="none" stroke="#111" strokeWidth="8" strokeLinecap="square" />
          <path d="M430 470 470 510M470 470 430 510" fill="none" stroke="#f7f1e8" strokeWidth="3" strokeLinecap="square" />
        </svg>
      </section>

      <section className="cc-decade">
        <p className="cc-kicker">On the municipal track</p>
        <h1>
          The brightest
          <span>weekend yet</span>
        </h1>
        <DecadeDeck />
        <svg className="cc-decade-bolt" viewBox="0 0 110 204" aria-hidden="true">
          <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#111" transform="translate(8 10)" />
          <path d="M42 8 90 8 54 92 96 92 8 188 42 112 6 112Z" fill="#efe44a" stroke="#111" strokeWidth="6" strokeLinejoin="round" />
        </svg>
      </section>
    </div>
  )
}

function Kit() {
  return (
    <article className="cc-page cc-kit">
      <p className="cc-kicker">The capsule</p>
      <h1>Court cotton and weekend kit for six starts.</h1>
      <ol className="cc-kit-list">
        <li>
          <span>01</span>
          Warm-up top in cinder red
        </li>
        <li>
          <span>02</span>
          Track shorts with a white bar
        </li>
        <li>
          <span>03</span>
          A club bag, not a shop cart
        </li>
      </ol>
    </article>
  )
}

function Season() {
  return (
    <article className="cc-page cc-season">
      <p className="cc-kicker">The look</p>
      <h1><span>A season of starts,</span><span>not a retail archive.</span></h1>
      <p className="cc-lede">Six weekends on the municipal track.</p>
      <p className="cc-lede is-follow">The colours come from the cinder, the chalk, and the floodlights.</p>
      <ol className="cc-rule-list">
        <li>
          <span>01</span>
          The cinder
        </li>
        <li>
          <span>02</span>
          The chalk
        </li>
        <li>
          <span>03</span>
          The floodlights
        </li>
      </ol>
    </article>
  )
}

function About() {
  return (
    <article className="cc-page cc-club">
      <p className="cc-kicker">The club</p>
      <h1><span>Six weekends on</span><span>the municipal track.</span></h1>
      <p className="cc-lede">Cinder Club meets in Westfen.</p>
      <dl className="cc-facts">
        <div>
          <dt>Place</dt>
          <dd>Westfen</dd>
        </div>
        <div>
          <dt>The season</dt>
          <dd>Six weekends</dd>
        </div>
        <div>
          <dt>On this site</dt>
          <dd>A letter, not a checkout</dd>
        </div>
      </dl>
      <p className="cc-note">
        The colours come from the cinder, the chalk, and the floodlights.
      </p>
    </article>
  )
}

function Letter() {
  return (
    <article className="cc-page cc-letter">
      <p className="cc-kicker">A letter</p>
      <h1>Write to the club.</h1>
      <p className="cc-lede">Leave a note about a weekend on the track.</p>
      <dl className="cc-facts">
        <div>
          <dt>The note</dt>
          <dd>A weekend on the track</dd>
        </div>
        <div>
          <dt>The shop</dt>
          <dd>There is no shop</dd>
        </div>
        <div>
          <dt>The form</dt>
          <dd>No form that sends</dd>
        </div>
      </dl>
      <p className="cc-note">This site has a letter, not a checkout.</p>
    </article>
  )
}

export function CinderClubPage() {
  const [menu, setMenu] = useState(false)
  useStudioLenis()
  return (
    <div className="cc">
      <header className="cc-bar">
        <button type="button" className="cc-chip" onClick={() => setMenu(true)}>
          Menu
        </button>
        <Link className="cc-mark" to="/cinder-club">
          Cinder Club
        </Link>
        <div className="cc-bar-right">
          <span className="cc-chip">EN</span>
          <Link className="cc-chip" to="/cinder-club/kit">
            Kit
          </Link>
        </div>
      </header>
      {menu ? (
        <div className="cc-menu">
          <button type="button" className="cc-chip" onClick={() => setMenu(false)}>
            Close
          </button>
          <nav>
            <Link to="/cinder-club" onClick={() => setMenu(false)}>
              Home
            </Link>
            <Link to="/cinder-club/kit" onClick={() => setMenu(false)}>
              Kit
            </Link>
            <Link to="/cinder-club/season" onClick={() => setMenu(false)}>
              Season
            </Link>
            <Link to="/cinder-club/about" onClick={() => setMenu(false)}>
              The club
            </Link>
            <Link to="/cinder-club/letter" onClick={() => setMenu(false)}>
              Letter
            </Link>
          </nav>
        </div>
      ) : null}
      <Routes>
        <Route index element={<Home />} />
        <Route path="kit" element={<Kit />} />
        <Route path="season" element={<Season />} />
        <Route path="about" element={<About />} />
        <Route path="letter" element={<Letter />} />
      </Routes>
      <footer className="cc-feet">
        <Link to="/">Site Recreations</Link>
      </footer>
    </div>
  )
}
