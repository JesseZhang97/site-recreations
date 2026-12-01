import { useState } from "react"
import { Link } from "react-router-dom"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import { nodes } from "./talk"
import "./WrenPage.css"

function Attendant() {
  return (
    <div className="wren-figure" aria-hidden="true">
      <span className="wren-lamp" />
      <span className="wren-shade" />
      <span className="wren-desk" />
      <span className="wren-body" />
      <span className="wren-head" />
      <span className="wren-bird" />
    </div>
  )
}

export function WrenPage() {
  const [phase, setPhase] = useState<"intro" | "talk">("intro")
  const [id, setId] = useState("start")
  const [letter, setLetter] = useState("")
  const [kept, setKept] = useState(false)
  const node = nodes[id]

  return (
    <div className={`wren is-${phase}`}>
      <header className="wren-bar">
        <Link className="wren-word" to="/wren">
          Wren
        </Link>
        <button
          type="button"
          className="wren-talk-link"
          onClick={() => {
            setPhase("talk")
            setId("start")
            setKept(false)
            setLetter("")
          }}
        >
          Let’s talk
        </button>
      </header>

      {phase === "intro" ? (
        <button type="button" className="wren-intro" onClick={() => setPhase("talk")}>
          <p className="wren-glitch">
            <span>A desk at the end of the hall</span>
            <span>Wren keeps the papers</span>
            <span className="is-noise">xk; desk / west fen</span>
          </p>
        </button>
      ) : (
        <main className="wren-stage">
          <Attendant />
          <section className="wren-panel">
            {id === "start" && !node.letter ? (
              <p className="wren-hint">[click a line to answer]</p>
            ) : null}
            <p className="wren-line">{node.line}</p>
            {node.letter ? (
              <form
                className="wren-letter"
                onSubmit={(event) => {
                  event.preventDefault()
                  setKept(true)
                }}
              >
                <label>
                  A letter for the desk
                  <textarea
                    rows={4}
                    value={letter}
                    onChange={(event) => setLetter(event.target.value)}
                  />
                </label>
                <button type="submit">Leave it here</button>
                {kept ? <p className="wren-kept">Kept on the desk. Nothing was sent.</p> : null}
              </form>
            ) : null}
            <ul className="wren-choices">
              {node.choices?.map((choice) => (
                <li key={choice.next + choice.label}>
                  <button
                    type="button"
                    onClick={() => {
                      setId(choice.next)
                      if (choice.next === "start") {
                        setKept(false)
                        setLetter("")
                      }
                    }}
                  >
                    {choice.label}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        </main>
      )}

      <footer className="wren-feet">
        <Link to="/">Site Recreations</Link>
      </footer>
    </div>
  )
}
