import { useEffect, useRef, useState } from "react"
import { Link, Navigate, Route, Routes, useParams } from "react-router-dom"
import "@fontsource/bricolage-grotesque/400.css"
import "@fontsource/bricolage-grotesque/700.css"
import "@fontsource/bricolage-grotesque/800.css"
import { weaves, type Weave } from "./weaves"
import faceSrc from "./assets/roll-face.jpg"
import wallSrc from "./assets/roll-wall.jpg"
import tearSrc from "./assets/roll-tear.webp"
import "./TwillPage.css"

function PullTab({ onPull }: { onPull: () => void }) {
  return (
    <button className="twill-tab" type="button" onClick={onPull}>
      Tear here
    </button>
  )
}

const ROLL_SEGS = 48

function Roll({
  weave,
  spin,
  onSpin,
  onSpinEnd,
}: {
  weave: Weave
  spin: number
  onSpin: (delta: number) => void
  onSpinEnd?: () => void
}) {
  const lastX = useRef<number | null>(null)

  return (
    <div
      className="twill-roll"
      style={{
        ["--spin" as string]: `${spin}deg`,
        ["--cloth" as string]: weave.cloth,
        ["--ink" as string]: weave.ink,
        ["--segs" as string]: ROLL_SEGS,
        ["--wall" as string]: `url(${wallSrc})`,
      }}
      onPointerDown={(event) => {
        lastX.current = event.clientX
        event.currentTarget.setPointerCapture(event.pointerId)
      }}
      onPointerMove={(event) => {
        if (lastX.current == null) return
        onSpin(event.clientX - lastX.current)
        lastX.current = event.clientX
      }}
      onPointerUp={() => {
        lastX.current = null
        onSpinEnd?.()
      }}
      onPointerCancel={() => {
        lastX.current = null
        onSpinEnd?.()
      }}
      role="slider"
      aria-label={`Turn the ${weave.name} roll`}
      aria-valuemin={0}
      aria-valuemax={360}
      aria-valuenow={((spin % 360) + 360) % 360}
    >
      <div className="twill-roll-shadow" aria-hidden="true" />
      <div className="twill-roll-body">
        <div className="twill-roll-face twill-roll-front">
          <img className="twill-roll-face-photo" src={faceSrc} alt="" />
          <p className="twill-roll-mark">Twill</p>
          <div className="twill-roll-label">
            <h2>{weave.name}</h2>
            <p>
              {weave.width} · {weave.length}
            </p>
            <p>{weave.fibre}</p>
          </div>
        </div>
        <div className="twill-roll-face twill-roll-back" aria-hidden="true">
          <img className="twill-roll-face-photo" src={faceSrc} alt="" />
        </div>
        <div className="twill-roll-wall" aria-hidden="true">
          {Array.from({ length: ROLL_SEGS }, (_, index) => (
            <span
              key={index}
              className="twill-roll-seg"
              style={{ ["--i" as string]: index }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function Home() {
  const [index, setIndex] = useState(0)
  const [spin, setSpin] = useState(8)
  const [torn, setTorn] = useState(false)
  const accum = useRef(0)
  const velocity = useRef(0)
  const coast = useRef(0)
  const weave = weaves[index]

  useEffect(() => () => window.cancelAnimationFrame(coast.current), [])

  const applyDelta = (delta: number) => {
    setSpin((value) => value + delta * 0.6)
    accum.current += delta
    if (accum.current > 140) {
      setIndex((value) => (value + 1) % weaves.length)
      accum.current = 0
    } else if (accum.current < -140) {
      setIndex((value) => (value + weaves.length - 1) % weaves.length)
      accum.current = 0
    }
  }

  const onSpinEnd = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const tick = () => {
      if (Math.abs(velocity.current) < 0.18) {
        velocity.current = 0
        return
      }
      applyDelta(velocity.current)
      velocity.current *= 0.935
      coast.current = window.requestAnimationFrame(tick)
    }
    window.cancelAnimationFrame(coast.current)
    coast.current = window.requestAnimationFrame(tick)
  }

  return (
    <div className="twill-home">
      <section className="twill-hero">
        <p className="twill-eyebrow">Mending tapes for cloth that is still in use.</p>
        <h1>
          <span>We’re</span>
          <span className="twill-hero-mark">Twill</span>
          <span>here to</span>
          <strong>Hold the seam.</strong>
        </h1>
        <div className="twill-hero-roll">
          <Roll
            weave={weave}
            spin={spin}
            onSpin={(delta) => {
              window.cancelAnimationFrame(coast.current)
              velocity.current = delta
              applyDelta(delta)
            }}
            onSpinEnd={onSpinEnd}
          />
        </div>
        <div className={torn ? "twill-strip is-out" : "twill-strip"}>
          <img className="twill-strip-art" src={tearSrc} alt="" />
          <p>A torn cuff, a school-bag strap, a coat that still fits.</p>
        </div>
        <PullTab onPull={() => setTorn(true)} />
      </section>

      <section className="twill-board" aria-label="Workshop board">
        <article className="twill-note twill-note-list">
          <p className="twill-note-tape" aria-hidden="true" />
          <h2>On the bench</h2>
          <ul>
            <li>Darn the left elbow</li>
            <li>Bind the tote strap</li>
            <li>Mark the pattern on paper</li>
          </ul>
        </article>
        <div className="twill-hang" aria-hidden="true">
          <span className="twill-hang-roll" />
          <span className="twill-hang-length" />
        </div>
        <article className="twill-kraft">
          <h2>
            A torn cuff, a moving-day bag, a school project, a coat kept another season.
          </h2>
        </article>
        <article className="twill-clip-card">
          <span className="twill-clip" aria-hidden="true" />
          <p>Cotton, linen, and paper. Tear a length. Stick it down. Keep the garment.</p>
        </article>
      </section>
    </div>
  )
}

function About() {
  return (
    <article className="twill-page">
      <p className="twill-kicker">The workshop</p>
      <h1>A small bench for cloth that is not finished.</h1>
      <p className="twill-lede">
        Twill makes mending tapes in cotton, linen, and paper.
      </p>
      <dl className="twill-facts">
        <div>
          <dt>Cotton</dt>
          <dd>Unbleached, 20 mm</dd>
        </div>
        <div>
          <dt>Linen</dt>
          <dd>Flax slub, 25 mm</dd>
        </div>
        <div>
          <dt>Paper</dt>
          <dd>Kraft, 24 mm</dd>
        </div>
      </dl>
      <p className="twill-follow">The line is cut on a small bench, and the garments stay in use.</p>
    </article>
  )
}

function Products() {
  return (
    <article className="twill-page">
      <p className="twill-kicker">The three weaves</p>
      <h1>Pick a fibre, tear a length.</h1>
      <p className="twill-lede">Cotton, linen, and paper, cut for cloth that is still in use.</p>
      <ul className="twill-product-list">
        {weaves.map((weave) => (
          <li key={weave.slug}>
            <Link to={`/twill/products/${weave.slug}`}>
              <span>{weave.name}</span>
              <span>
                {weave.fibre} · {weave.width}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </article>
  )
}

function Product() {
  const { weave } = useParams()
  const item = weaves.find((entry) => entry.slug === weave)
  if (!item) return <Navigate to="/twill/products" replace />
  return (
    <article className="twill-page">
      <p className="twill-kicker">{item.fibre}</p>
      <h1>{item.name}</h1>
      <p className="twill-lede">{item.use}</p>
      <dl className="twill-facts">
        <div>
          <dt>Width</dt>
          <dd>{item.width}</dd>
        </div>
        <div>
          <dt>Length</dt>
          <dd>{item.length}</dd>
        </div>
        <div>
          <dt>Fibre</dt>
          <dd>{item.fibre}</dd>
        </div>
      </dl>
      <p className="twill-follow">{item.body}</p>
      <p>
        <Link to="/twill/products">All weaves</Link>
      </p>
    </article>
  )
}

function Notes() {
  return (
    <article className="twill-page">
      <p className="twill-kicker">Workshop notes</p>
      <h1>Short notes from the bench.</h1>
      <ul className="twill-log">
        <li>
          <span>2026.04</span>
          Linen slub held through a wash on a wool elbow.
        </li>
        <li>
          <span>2026.02</span>
          Paper tape added for pattern work, not for garments.
        </li>
        <li>
          <span>2025.11</span>
          Cotton width settled at twenty millimetres.
        </li>
      </ul>
    </article>
  )
}

function Letter() {
  return (
    <article className="twill-page">
      <p className="twill-kicker">A letter</p>
      <h1>Write to the bench.</h1>
      <p className="twill-lede">Write to the bench if you want a length later.</p>
      <dl className="twill-facts">
        <div>
          <dt>Orders</dt>
          <dd>This room does not take them</dd>
        </div>
        <div>
          <dt>The form</dt>
          <dd>Nothing entered here is sent</dd>
        </div>
        <div>
          <dt>The bench</dt>
          <dd>A letter, not a checkout</dd>
        </div>
      </dl>
    </article>
  )
}

export function TwillPage() {
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    if (media.matches) {
      setReady(true)
      return
    }
    const id = window.setTimeout(() => setReady(true), 900)
    return () => window.clearTimeout(id)
  }, [])

  return (
    <div className={ready ? "twill is-ready" : "twill"}>
      <header className="twill-bar">
        <Link className="twill-wordmark" to="/twill">
          Twill
        </Link>
        <nav>
          <Link to="/twill/about">About</Link>
          <Link to="/twill/products">Products</Link>
          <Link to="/twill/notes">Notes</Link>
          <Link to="/twill/contact">Letter</Link>
        </nav>
      </header>
      <Routes>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:weave" element={<Product />} />
        <Route path="notes" element={<Notes />} />
        <Route path="contact" element={<Letter />} />
      </Routes>
      <footer className="twill-feet">
        <Link to="/">Site Recreations</Link>
      </footer>
    </div>
  )
}
