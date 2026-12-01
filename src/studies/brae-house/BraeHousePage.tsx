import { useRef, useState } from "react"
import { Link, Route, Routes } from "react-router-dom"
import { FigMark, HouseScene } from "./BraeHouseArt"
import { gsap, useStudioLenis, useStudioScroll } from "../studioMotion"
import "./BraeHousePage.css"

function Home() {
  const [night, setNight] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)

  useStudioScroll(rootRef, () => {
    const take = rootRef.current?.querySelector(".bh-take")
    if (!take) return

    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: take,
        start: "top top",
        end: "+=175%",
        pin: true,
        scrub: 0.7,
        anticipatePin: 1,
      },
    })

    tl.to(".bh-intro-wash", { opacity: 0, duration: 0.42, ease: "none" }, 0.04)
    tl.to(".bh-ghost", { opacity: 0, duration: 0.28, ease: "none" }, 0.1)
    tl.to(".bh-mark-art", { opacity: 0, duration: 0.2, ease: "none" }, 0.12)
    tl.to(".bh-tag", { opacity: 0, duration: 0.22, ease: "none" }, 0.12)
    tl.to(".bh-side", { opacity: 0, y: -12, duration: 0.22, ease: "none" }, 0.16)
    tl.to(".bh-intro h1", { y: "-28vh", duration: 0.48, ease: "none" }, 0.12)
    tl.to(".bh-intro h1", { opacity: 0, duration: 0.18, ease: "none" }, 0.48)
    tl.fromTo(
      ".bh-scene-copy",
      { opacity: 0 },
      { opacity: 1, duration: 0.28, ease: "none" },
      0.5,
    )
    tl.fromTo(
      ".bh-scene-art",
      { scale: 1.08 },
      { scale: 1, duration: 0.85, ease: "none" },
      0,
    )

    gsap.fromTo(
      ".bh-frame",
      { scale: 0.78 },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".bh-location",
          start: "top 85%",
          end: "top 40%",
          scrub: 0.5,
        },
      },
    )
  }, [])

  return (
    <div ref={rootRef} className={`bh-home ${night ? "is-night" : "is-day"}`}>
      <div className="bh-take">
        <div className="bh-take-stage">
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

          <section className="bh-intro">
            <div className="bh-intro-wash" aria-hidden="true" />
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
        </div>
      </div>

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
  useStudioLenis()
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
