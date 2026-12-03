import { useEffect, useRef, useState, type RefObject } from "react"
import { Link, Route, Routes } from "react-router-dom"
import { FigMark, HouseScene } from "./BraeHouseArt"
import { HouseWorld } from "./HouseWorld"
import { LetterDesk } from "./LetterDesk"
import { gsap, prefersReducedMotion, useStudioLenis, useStudioScroll } from "../studioMotion"
import "./BraeHousePage.css"

function useMotion() {
  const [motion, setMotion] = useState(() => !prefersReducedMotion())
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const onChange = () => setMotion(!mq.matches)
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])
  return motion
}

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

function useRoomMotion(rootRef: RefObject<HTMLElement | null>) {
  useStudioScroll(rootRef, () => {
    const root = rootRef.current
    if (!root) return
    if (root.querySelector(".bh-live")) return
    gsap.fromTo(
      root.querySelectorAll(".bh-room-art"),
      { y: 12 },
      {
        y: -28,
        ease: "none",
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom top",
          scrub: 0.7,
        },
      },
    )
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from(".bh-room-art", {
        y: 36,
        scale: 1.04,
        duration: 1.15,
        ease: "power2.out",
      })
      gsap.from(".bh-room-copy > *", {
        y: 22,
        opacity: 0,
        duration: 0.72,
        stagger: 0.08,
        ease: "power2.out",
        delay: 0.1,
      })
    }, root)
    return () => ctx.revert()
  }, [rootRef])
}

function Rooms() {
  const rootRef = useRef<HTMLElement>(null)
  const motion = useMotion()
  useRoomMotion(rootRef)
  return (
    <article ref={rootRef} className="bh-page is-room is-rooms">
      <div className="bh-room-bleed">
        <div className="bh-room-art bh-live">
          <HouseWorld start="rooms" motion={motion} />
        </div>
        <div className="bh-room-copy">
          <p className="bh-kicker">The rooms</p>
          <h1>A west room, a kitchen, and a path of stone.</h1>
          <p className="bh-lede">A west room for the evening, and a kitchen that opens to the path.</p>
          <p className="bh-hint">Drag to look. Walk or scroll to move through the rooms.</p>
        </div>
      </div>
      <div className="bh-room-field">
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
      </div>
    </article>
  )
}

function Approach() {
  const rootRef = useRef<HTMLElement>(null)
  const motion = useMotion()
  useRoomMotion(rootRef)
  return (
    <article ref={rootRef} className="bh-page is-room is-path">
      <div className="bh-room-bleed">
        <div className="bh-room-art bh-live">
          <HouseWorld start="path" motion={motion} />
        </div>
        <div className="bh-room-copy">
          <p className="bh-kicker">The path</p>
          <h1>The approach climbs the last of the hill.</h1>
          <p className="bh-lede">A short path of pale stone, with a fig tree at the turn.</p>
          <p className="bh-hint">Drag to look. Walk or scroll the path.</p>
        </div>
      </div>
      <div className="bh-room-field">
        <FigMark />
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
      </div>
    </article>
  )
}

function Letter() {
  const rootRef = useRef<HTMLElement>(null)
  const motion = useMotion()
  useRoomMotion(rootRef)
  return (
    <article ref={rootRef} className="bh-page is-room is-letter">
      <div className="bh-room-copy">
        <FigMark />
        <p className="bh-kicker">A letter</p>
        <h1>Write to the house.</h1>
        <p className="bh-lede">Write a letter to the house, and we will write back.</p>
        <p className="bh-hint">Click the notebook to write. The letter stays on the desk.</p>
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
      </div>
      <div className="bh-room-art bh-letter-frame bh-frame bh-live">
        <LetterDesk motion={motion} />
      </div>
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
