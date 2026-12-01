import { useState } from "react"
import { Link, Route, Routes } from "react-router-dom"
import "@fontsource/archivo-black/400.css"
import "@fontsource/bricolage-grotesque/700.css"
import "@fontsource/bricolage-grotesque/800.css"
import "./CinderClubPage.css"

function Shapes() {
  return (
    <div className="cc-shapes" aria-hidden="true">
      <span className="cc-bolt" />
      <span className="cc-arc is-pink" />
      <span className="cc-dot" />
      <span className="cc-arc is-blue" />
      <span className="cc-tri" />
    </div>
  )
}

function HeroArt() {
  return (
    <div className="cc-hero-art" aria-hidden="true">
      <span className="cc-sky" />
      <span className="cc-track" />
      <span className="cc-lane" />
      <span className="cc-lane is-two" />
      <span className="cc-block" />
      <span className="cc-block is-two" />
      <span className="cc-watch" />
    </div>
  )
}

function Home() {
  return (
    <div className="cc-home">
      <section className="cc-hero">
        <Shapes />
        <div className="cc-poster">
          <HeroArt />
          <p className="cc-lockup">
            <span>Cinder</span>
            <strong>Club</strong>
          </p>
        </div>
      </section>

      <section className="cc-bleed" aria-hidden="true">
        <div className="cc-runner">
          <span className="cc-arm" />
          <span className="cc-torso" />
          <span className="cc-braid" />
          <span className="cc-braid is-two" />
        </div>
      </section>

      <section className="cc-grid-field">
        <span className="cc-dot is-field" aria-hidden="true" />
        <span className="cc-star" aria-hidden="true" />
      </section>

      <section className="cc-decade">
        <p className="cc-kicker">On the municipal track</p>
        <h1>
          The brightest
          <span>weekend</span>
          <span>of the year</span>
        </h1>
        <div className="cc-board" aria-hidden="true">
          <span className="cc-deck" />
          <span className="cc-bolt is-board" />
        </div>
      </section>
    </div>
  )
}

function Kit() {
  return (
    <article className="cc-page">
      <p className="cc-kicker">The capsule</p>
      <h1>Court cotton and weekend kit, invented for the club.</h1>
      <ul>
        <li>Warm-up top in cinder red</li>
        <li>Track shorts with a white bar</li>
        <li>A club bag, not a shop cart</li>
      </ul>
    </article>
  )
}

function Season() {
  return (
    <article className="cc-page">
      <p className="cc-kicker">The look</p>
      <h1>A season of starts, not a retail archive.</h1>
      <p>Six weekends on the municipal track. The colours come from the cinder, the chalk, and the floodlights.</p>
    </article>
  )
}

function About() {
  return (
    <article className="cc-page">
      <p className="cc-kicker">The club</p>
      <h1>A fictional track club in an invented town.</h1>
      <p>
        Cinder Club is a 1990s municipal-track capsule. The place, the kit, and
        the pictures are our own. This site has a letter, not a checkout.
      </p>
    </article>
  )
}

function Letter() {
  return (
    <article className="cc-page">
      <p className="cc-kicker">A letter</p>
      <h1>Write to the club.</h1>
      <p>Leave a note about a weekend on the track. There is no shop and no form that sends.</p>
    </article>
  )
}

export function CinderClubPage() {
  const [menu, setMenu] = useState(false)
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
