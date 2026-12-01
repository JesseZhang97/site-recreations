import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import "@fontsource-variable/source-sans-3/wght.css"
import { FormatShape, FormatStrip } from "./QuadArt"
import { advice, formats } from "./lessons"
import "./QuadPage.css"

export function QuadPage() {
  const [notes, setNotes] = useState(false)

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
        </section>

        {formats.map((format) => (
          <section key={format.id} className="qd-format" id={format.id}>
            <div className="qd-format-head">
              <p className="qd-num">{format.num}</p>
              <div>
                <h2>{format.title}</h2>
                <p className="qd-ratio">{format.ratio}</p>
              </div>
              <FormatShape kind={format.kind} className="qd-hero-shape" />
            </div>
            <p className="qd-format-lede">{format.lede}</p>
            <ol className="qd-sections">
              {format.sections.map((section) => (
                <li key={section.id}>
                  <div className="qd-section-head">
                    <span>{section.num}</span>
                    <h3>{section.title}</h3>
                  </div>
                  <ul>
                    {section.items.map((item) => (
                      <li key={item.label}>
                        <strong>{item.label}</strong>
                        <span>{item.line}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="qd-note">{section.note}</p>
                </li>
              ))}
            </ol>
          </section>
        ))}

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

        <p className="qd-foot">A typographic workbook. Original copy, original shapes.</p>
      </main>
    </div>
  )
}
