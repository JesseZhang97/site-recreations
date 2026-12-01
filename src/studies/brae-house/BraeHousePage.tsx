import { useState } from "react"
import { Link, Route, Routes } from "react-router-dom"
import { FigMark, HouseScene } from "./BraeHouseArt"
import "./BraeHousePage.css"

function Home() {
  const [night, setNight] = useState(false)
  return (
    <div className={`bh-home ${night ? "is-night" : "is-day"}`}>
      <section className="bh-intro">
        <span className="bh-ghost">the slope</span>
        <FigMark />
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
        <HouseScene night={night} />
        <div className="bh-scene-copy">
          <h2>
            Brae
            <span>House</span>
            <em>the slope</em>
          </h2>
          <p className="bh-switch-line">
            <span>A slope</span>
            <span className="bh-switch-group">
              <button type="button" className={!night ? "is-on" : ""} onClick={() => setNight(false)}>
                By day
              </button>
              <span className="bh-rule" />
              <button type="button" className={night ? "is-on" : ""} onClick={() => setNight(true)}>
                By night
              </button>
            </span>
            <span>to face west</span>
          </p>
        </div>
      </section>

      <section className="bh-location">
        <div className="bh-location-lockup">
          <h2>West light</h2>
          <p>A house that faces the evening.</p>
        </div>
        <div className="bh-frames">
          <figure className={`bh-frame ${night ? "is-night" : "is-day"}`}>
            <HouseScene night={night} />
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
      <p className="bh-lede">A west room for the evening, and a kitchen that opens to the path.</p>
      <dl className="bh-facts">
        <div>
          <dt>West room</dt>
          <dd>For the evening</dd>
        </div>
        <div>
          <dt>Kitchen</dt>
          <dd>Opens to the path</dd>
        </div>
        <div>
          <dt>The floor</dt>
          <dd>Stone that holds the day’s heat</dd>
        </div>
      </dl>
    </article>
  )
}

function Approach() {
  return (
    <article className="bh-page">
      <p className="bh-kicker">The path</p>
      <h1>The approach climbs the last of the hill.</h1>
      <p className="bh-lede">A short path of pale stone, with a fig tree at the turn.</p>
      <dl className="bh-facts">
        <div>
          <dt>The climb</dt>
          <dd>The last of the hill</dd>
        </div>
        <div>
          <dt>The path</dt>
          <dd>Pale stone</dd>
        </div>
        <div>
          <dt>The turn</dt>
          <dd>A fig tree</dd>
        </div>
      </dl>
    </article>
  )
}

function Letter() {
  return (
    <article className="bh-page">
      <p className="bh-kicker">A letter</p>
      <h1>Write to the house.</h1>
      <p className="bh-lede">Write a letter to the house, and we will write back.</p>
      <dl className="bh-facts">
        <div>
          <dt>The note</dt>
          <dd>A letter to the house</dd>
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
