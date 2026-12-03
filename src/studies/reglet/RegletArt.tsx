import type { ReactElement } from "react"

export function LockupBars(): ReactElement {
  return (
    <span className="rg-bars" aria-hidden="true">
      <i />
      <i />
      <i />
      <i />
    </span>
  )
}

export function SheetFigure({ slug }: { slug: string }): ReactElement {
  if (slug === "width") {
    return (
      <figure className="rg-fig is-width" aria-hidden="true">
        <div className="rg-measure-line">
          {Array.from({ length: 61 }, (_, i) => (
            <i
              key={i}
              className={i % 10 === 0 ? "is-ten" : i % 5 === 0 ? "is-five" : "is-one"}
              style={{ left: `${(i / 60) * 100}%` }}
            />
          ))}
          {[0, 30, 60].map((n) => (
            <span key={n} style={{ left: `${(n / 60) * 100}%` }}>
              {n}
            </span>
          ))}
        </div>
      </figure>
    )
  }
  if (slug === "align") {
    return (
      <figure className="rg-fig is-align" aria-hidden="true">
        <b className="rg-rail" />
        <p>Edges that agree</p>
        <p>without a grid</p>
        <p>drawn in ink.</p>
      </figure>
    )
  }
  if (slug === "lead") {
    return (
      <figure className="rg-fig is-lead" aria-hidden="true">
        {["The air", "between one line", "and the next", "keeps the pace."].map((line, i) => (
          <p key={i}>
            <i>{i + 1}</i>
            {line}
          </p>
        ))}
      </figure>
    )
  }
  return (
    <figure className="rg-fig is-season" aria-hidden="true">
      {["Width", "Align", "Lead", "Season"].map((name, i) => (
        <span key={name}>
          <em>0{i + 1}</em>
          {name}
        </span>
      ))}
    </figure>
  )
}

export function MeasureRule(): ReactElement {
  const ticks = Array.from({ length: 81 }, (_, i) => i)
  return (
    <figure className="rg-specimen" aria-hidden="true">
      <div className="rg-ruler">
        {ticks.map((n) => (
          <i
            key={n}
            className={n % 10 === 0 ? "is-ten" : n % 5 === 0 ? "is-five" : "is-one"}
            style={{ left: `${(n / 80) * 100}%` }}
          />
        ))}
        {[0, 20, 40, 60, 80].map((n) => (
          <span key={n} style={{ left: `${(n / 80) * 100}%` }}>
            {n}
          </span>
        ))}
      </div>
      <div className="rg-columns">
        <p>
          The stage is a pale field. Type sits on a shared left rail. Vertical bars mark the
          opening, the way a reglet marks a line of type.
        </p>
        <p>
          Measure is sixty characters, more or less. Leading is a steady step. The eye walks the
          line, then the next, without a stumble.
        </p>
      </div>
      <p className="rg-sixty">
        <span>60</span>
        <span className="rg-sixty-line">
          Measure holds sixty characters; the eye walks the next line.
        </span>
      </p>
    </figure>
  )
}
