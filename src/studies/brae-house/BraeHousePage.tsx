import { useState } from "react"
import { Link, Route, Routes } from "react-router-dom"
import "./BraeHousePage.css"

function House({ night }: { night: boolean }) {
  return (
    <div className={`bh-house ${night ? "is-night" : "is-day"}`} aria-hidden="true">
      <span className="bh-sky" />
      <span className="bh-hill" />
      <span className="bh-tree is-a" />
      <span className="bh-tree is-b" />
      <span className="bh-tree is-c" />
      <span className="bh-block is-left" />
      <span className="bh-block is-mid" />
      <span className="bh-block is-right" />
      <span className="bh-vine" />
      <span className="bh-pool" />
    </div>
  )
}

function Home() {
  const [night, setNight] = useState(false)
  return (
    <div className={`bh-home ${night ? "is-night" : "is-day"}`}>
      <section className="bh-intro">
        <span className="bh-ghost">the slope</span>
        <div className="bh-mark" aria-hidden="true" />
        <p className="bh-side is-left">West</p>
        <h1>
          Brae
          <span>House</span>
          <em>the slope</em>
        </h1>
        <p className="bh-side is-right">Hill</p>
        <p className="bh-tag">
          Brae House
          <span>A house that faces the evening.</span>
        </p>
      </section>

      <section className="bh-scene">
        <House night={night} />
        <div className="bh-scene-copy">
          <h2>
            Brae
            <span>House</span>
            <em>the slope</em>
          </h2>
          <p className="bh-switch-line">
            <span>A slope</span>
            <button type="button" className={!night ? "is-on" : ""} onClick={() => setNight(false)}>
              By day
            </button>
            <span className="bh-rule" />
            <button type="button" className={night ? "is-on" : ""} onClick={() => setNight(true)}>
              By night
            </button>
            <span>to face west</span>
          </p>
        </div>
      </section>

      <section className="bh-location">
        <h2>West light</h2>
        <div className="bh-frames">
          <figure className={`bh-frame ${night ? "is-night" : "is-day"}`}>
            <House night={night} />
          </figure>
        </div>
      </section>
    </div>
  )
}

function Rooms() {
  return (
    <article className="bh-page">
      <p className="bh-kicker">The rooms</p>
      <h1>A west room, a kitchen, and a path of stone.</h1>
      <p>The rooms are invented for this hillside house. There is no plan taken from another building.</p>
    </article>
  )
}

function Approach() {
  return (
    <article className="bh-page">
      <p className="bh-kicker">The path</p>
      <h1>The approach climbs the last of the hill.</h1>
      <p>A short path of pale stone, with a fig tree at the turn.</p>
    </article>
  )
}

function Letter() {
  return (
    <article className="bh-page">
      <p className="bh-kicker">A letter</p>
      <h1>Write to the house.</h1>
      <p>There is a letter, not a booking form.</p>
    </article>
  )
}

export function BraeHousePage() {
  return (
    <div className="bh">
      <header className="bh-bar">
        <Link className="bh-word" to="/brae-house">
          Brae House
        </Link>
        <nav>
          <Link to="/brae-house/rooms">Rooms</Link>
          <Link to="/brae-house/approach">The path</Link>
          <Link to="/brae-house/letter">Letter</Link>
        </nav>
      </header>
      <Routes>
        <Route index element={<Home />} />
        <Route path="rooms" element={<Rooms />} />
        <Route path="approach" element={<Approach />} />
        <Route path="letter" element={<Letter />} />
      </Routes>
      <footer className="bh-feet">
        <Link to="/">Site Recreations</Link>
      </footer>
    </div>
  )
}
