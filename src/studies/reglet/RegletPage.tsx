import { Link, NavLink, Route, Routes, useNavigate, useParams } from "react-router-dom"
import "@fontsource/archivo-black/400.css"
import "@fontsource-variable/source-serif-4/wght.css"
import "@fontsource-variable/source-sans-3/wght.css"
import { sheets } from "./sheets"
import "./RegletPage.css"

export function RegletPage() {
  return (
    <div className="rg">
      <header className="rg-bar">
        <Link className="rg-mark" to="/reglet">
          Reglet
        </Link>
        <nav>
          <NavLink to="/reglet" end>
            Stage
          </NavLink>
          <NavLink to="/reglet/sheets">Sheets</NavLink>
          <NavLink to="/reglet/measure">Measure</NavLink>
        </nav>
        <Link className="rg-index" to="/">
          Site Recreations
        </Link>
      </header>
      <Routes>
        <Route index element={<StagePage />} />
        <Route path="sheets" element={<SheetsPage />} />
        <Route path="sheets/:slug" element={<SheetPage />} />
        <Route path="measure" element={<MeasurePage />} />
      </Routes>
    </div>
  )
}

function StagePage() {
  const navigate = useNavigate()
  return (
    <main className="rg-stage">
      <button
        className="rg-lockup"
        type="button"
        onClick={() => navigate("/reglet/sheets")}
        aria-label="Open the Reglet sheets"
      >
        <span className="rg-bars" aria-hidden="true">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="rg-word">REGLET</span>
      </button>
      <p className="rg-lede">A season of measures.</p>
      <button className="rg-enter" type="button" onClick={() => navigate("/reglet/sheets")}>
        Enter
      </button>
    </main>
  )
}

function SheetsPage() {
  return (
    <main className="rg-sheets">
      <p className="rg-kicker">Four sheets</p>
      <ul>
        {sheets.map((sheet) => (
          <li key={sheet.slug}>
            <Link to={`/reglet/sheets/${sheet.slug}`}>
              <em>{sheet.number}</em>
              <strong>{sheet.title}</strong>
              <span>{sheet.kicker}</span>
            </Link>
          </li>
        ))}
      </ul>
    </main>
  )
}

function SheetPage() {
  const { slug } = useParams()
  const index = sheets.findIndex((sheet) => sheet.slug === slug)
  const sheet = sheets[index]
  if (!sheet) {
    return (
      <main className="rg-article">
        <p>That sheet is not in this season.</p>
        <Link to="/reglet/sheets">Back to the sheets</Link>
      </main>
    )
  }
  const prev = sheets[index - 1]
  const next = sheets[index + 1]
  return (
    <main className="rg-article">
      <p className="rg-kicker">
        Sheet {sheet.number}
      </p>
      <h1>{sheet.title}</h1>
      <p className="rg-lead">{sheet.kicker}</p>
      <p className="rg-body">{sheet.body}</p>
      <nav className="rg-pager">
        {prev ? <Link to={`/reglet/sheets/${prev.slug}`}>← {prev.title}</Link> : <span />}
        {next ? <Link to={`/reglet/sheets/${next.slug}`}>{next.title} →</Link> : <span />}
      </nav>
    </main>
  )
}

function MeasurePage() {
  return (
    <main className="rg-measure">
      <h1>Measure</h1>
      <div className="rg-rule" aria-hidden="true">
        <span>0</span>
        <span>20</span>
        <span>40</span>
        <span>60</span>
        <span>80</span>
      </div>
      <p>
        The stage is a pale field. Type sits on a shared left rail. Vertical bars mark the opening,
        the way a reglet marks a line of type.
      </p>
    </main>
  )
}
