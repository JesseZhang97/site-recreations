import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import "@fontsource-variable/source-sans-3/wght.css"
import { FormatStrip, WordReel } from "./QuadArt"
import { advice, formats, type FormatLesson } from "./lessons"
import "./QuadPage.css"

function ClockFace() {
  const [now, setNow] = useState(() => new Date())

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const tick = () => setNow(new Date())
    tick()
    if (reduced) return
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  const hours = now.getHours() % 12
  const minutes = now.getMinutes()
  const seconds = now.getSeconds()
  const hourAngle = hours * 30 + minutes * 0.5
  const minuteAngle = minutes * 6 + seconds * 0.1
  const secondAngle = seconds * 6

  return (
    <div className="qd-clock" aria-hidden="true">
      <span className="qd-clock-face" />
      {Array.from({ length: 12 }, (_, index) => (
        <i
          key={index}
          className="qd-clock-mark"
          style={{ transform: `rotate(${index * 30}deg)` }}
        />
      ))}
      <span className="qd-clock-hand is-hour" style={{ transform: `rotate(${hourAngle}deg)` }} />
      <span className="qd-clock-hand is-min" style={{ transform: `rotate(${minuteAngle}deg)` }} />
      <span className="qd-clock-hand is-sec" style={{ transform: `rotate(${secondAngle}deg)` }} />
      <span className="qd-clock-hub" />
    </div>
  )
}

function PlateMeta({ format, kicker = "Format" }: { format: FormatLesson; kicker?: string }) {
  return (
    <header className="qd-meta">
      <p className="qd-index-no">{format.num}</p>
      <div>
        <p className="qd-kicker-sm">{kicker}</p>
        <h2>{format.title}</h2>
        <p className="qd-ratio">{format.ratio}</p>
      </div>
    </header>
  )
}

function SpecList({ format }: { format: FormatLesson }) {
  return (
    <ol className="qd-specs">
      {format.sections.map((section) => (
        <li key={section.id}>
          <p className="qd-spec-no">{section.num}</p>
          <div>
            <h3>{section.title}</h3>
            <ul>
              {section.items.map((item) => (
                <li key={item.label}>{item.label}</li>
              ))}
            </ul>
            <p className="qd-note">{section.note}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

export function QuadPage() {
  const [notes, setNotes] = useState(false)
  const upright = formats[0]
  const wide = formats[1]
  const round = formats[2]
  const point = formats[3]

  useEffect(() => {
    document.documentElement.classList.add("is-quad")
    return () => document.documentElement.classList.remove("is-quad")
  }, [])

  return (
    <div className={"qd" + (notes ? " is-notes" : "")}>
      <header className="qd-bar">
        <a className="qd-mark" href="#top">
          Quad
        </a>
        <nav className="qd-jump" aria-label="Formats">
          {formats.map((format) => (
            <a key={format.id} href={`#${format.id}`}>
              {format.title}
            </a>
          ))}
        </nav>
        <button
          className="qd-notes"
          type="button"
          aria-pressed={notes}
          onClick={() => setNotes((value) => !value)}
        >
          Margin notes
        </button>
        <Link className="qd-index" to="/">
          Site Recreations
        </Link>
      </header>

      <main id="top" className="qd-main">
        <section className="qd-hero">
          <p className="qd-kicker">A workbook of shapes, ratios, and edges.</p>
          <h1 className="qd-title">Quad</h1>
          <p className="qd-lede">
            Four lessons on how a field’s shape, proportion, and boundary change what can be said
            inside it.
          </p>
          <FormatStrip />
          <p className="qd-desk-hint">Meant to be read on a wide desk.</p>
        </section>

        <section className="qd-stage" id="upright">
          <article className="qd-plate is-upright">
            <div className="qd-stack" aria-hidden="true">
              {"UPRIGHT".split("").map((letter) => (
                <span key={letter}>{letter}</span>
              ))}
            </div>
            <div className="qd-plate-body">
              <PlateMeta format={upright} />
              <p className="qd-format-lede">{upright.lede}</p>
              <SpecList format={upright} />
            </div>
          </article>
        </section>

        <section className="qd-stage" id="wide">
          <article className="qd-plate is-wide">
            <WordReel word="Wide" />
            <div className="qd-plate-body">
              <PlateMeta format={wide} />
              <p className="qd-format-lede">{wide.lede}</p>
              <SpecList format={wide} />
            </div>
          </article>
          <article className="qd-plate is-pill">
            <div className="qd-plate-body">
              <PlateMeta format={wide} kicker="Format, rounded" />
              <p className="qd-format-lede">
                The same wide field, with the corners taken off. The horizon stays, but the ends
                soften.
              </p>
            </div>
          </article>
        </section>

        <section className="qd-stage is-round-stage" id="round">
          <article className="qd-plate is-dial">
            <ClockFace />
            <div className="qd-dial-copy">
              <PlateMeta format={round} />
              <p className="qd-format-lede">{round.lede}</p>
            </div>
          </article>
          <div className="qd-fan" aria-hidden="true">
            {["Seal", "Window", "Dial"].map((label, index) => (
              <span key={label} className={"qd-fan-card is-" + index}>
                {label}
              </span>
            ))}
          </div>
          <div className="qd-round-specs">
            <SpecList format={round} />
          </div>
        </section>

        <section className="qd-stage" id="point">
          <article className="qd-plate is-point">
            <p className="qd-point-word" aria-hidden="true">
              Point
            </p>
            <div className="qd-plate-body">
              <PlateMeta format={point} />
              <p className="qd-format-lede">{point.lede}</p>
            </div>
          </article>
          <div className="qd-point-specs">
            <SpecList format={point} />
          </div>
        </section>

        <section className="qd-advice" id="advice">
          <p className="qd-kicker">Closing advice</p>
          <ol>
            {advice.map((item) => (
              <li key={item.num}>
                <span>{item.num}</span>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.line}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="qd-field" aria-hidden="true">
          <span className="qd-rule is-v" />
          <span className="qd-rule is-h" />
          <span className="qd-rule is-d1" />
          <span className="qd-rule is-d2" />
          <p className="qd-field-tick is-top">A field</p>
          <p className="qd-field-tick is-foot">and its edges</p>
        </section>

        <p className="qd-foot">A typographic workbook. Original copy, original shapes.</p>
      </main>
    </div>
  )
}
