import { useRef, useState } from "react"
import { Link } from "react-router-dom"
import "@fontsource/archivo-black/400.css"
import { places, type Place } from "./places"
import "./ClayWardPage.css"

type Point = { x: number; y: number }

export function ClayWardPage() {
  const [open, setOpen] = useState(false)
  const [then, setThen] = useState(false)
  const [night, setNight] = useState(false)
  const [zoom, setZoom] = useState(1)
  const [pos, setPos] = useState<Point>({ x: 0, y: 0 })
  const [active, setActive] = useState<Place | null>(null)
  const drag = useRef<{ start: Point; origin: Point } | null>(null)

  const onPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId)
    drag.current = { start: { x: event.clientX, y: event.clientY }, origin: pos }
  }
  const onPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!drag.current) return
    setPos({
      x: drag.current.origin.x + event.clientX - drag.current.start.x,
      y: drag.current.origin.y + event.clientY - drag.current.start.y,
    })
  }
  const onPointerUp = () => {
    drag.current = null
  }

  return (
    <div className={`cw ${open ? "is-map" : "is-intro"} ${night ? "is-night" : ""} ${then ? "is-then" : ""}`}>
      <header className="cw-bar">
        <Link to="/clay-ward">Clay Ward</Link>
        {open ? (
          <div className="cw-toggles">
            <button type="button" className={!then ? "is-on" : ""} onClick={() => setThen(false)}>
              Now
            </button>
            <button type="button" className={then ? "is-on" : ""} onClick={() => setThen(true)}>
              Then
            </button>
            <button type="button" className={!night ? "is-on" : ""} onClick={() => setNight(false)}>
              Day
            </button>
            <button type="button" className={night ? "is-on" : ""} onClick={() => setNight(true)}>
              Night
            </button>
          </div>
        ) : (
          <span />
        )}
      </header>

      {!open ? (
        <section className="cw-intro">
          <h1>
            <span>Climb to</span>
            <span className="cw-strip" aria-hidden="true">
              <span className="cw-mini" />
            </span>
            <span>Clay Ward</span>
          </h1>
          <button type="button" className="cw-discover" onClick={() => setOpen(true)}>
            Discover
          </button>
          <p>A stepped hillside of invented streets and courts. The map is ours to walk.</p>
        </section>
      ) : (
        <section className="cw-map">
          <div
            className="cw-board"
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
            onWheel={(event) => {
              event.preventDefault()
              setZoom((value) => Math.min(2.2, Math.max(0.7, value + (event.deltaY < 0 ? 0.08 : -0.08))))
            }}
          >
            <div
              className="cw-world"
              style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${zoom})` }}
            >
              <div className="cw-ground" />
              <span className="cw-block is-a" />
              <span className="cw-block is-b" />
              <span className="cw-block is-c" />
              <span className="cw-block is-d" />
              <span className="cw-block is-e" />
              <span className="cw-road is-h" />
              <span className="cw-road is-v" />
              {places.map((place) => (
                <button
                  key={place.slug}
                  type="button"
                  className={`cw-pin ${active?.slug === place.slug ? "is-on" : ""}`}
                  style={{ left: `${place.x}%`, top: `${place.y}%` }}
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => setActive(place)}
                >
                  {place.name}
                </button>
              ))}
            </div>
          </div>
          <p className="cw-hint">Drag the map. Scroll to zoom.</p>
          {active ? (
            <aside className="cw-card">
              <p className="cw-kicker">{then ? "Then" : "Now"}</p>
              <h2>{active.name}</h2>
              <p>{active.note}</p>
              <button type="button" onClick={() => setActive(null)}>
                Close
              </button>
            </aside>
          ) : null}
        </section>
      )}

      <footer className="cw-feet">
        <Link to="/">Site Recreations</Link>
      </footer>
    </div>
  )
}
