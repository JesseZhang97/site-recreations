import { useEffect, useMemo, useRef, useState, type ReactNode } from "react"
import { Link, NavLink, Route, Routes, useNavigate } from "react-router-dom"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/archivo-black"
import { CountInEngine } from "./engine"
import {
  cloneGrid,
  emptyGrid,
  roomLine,
  roomTitle,
  tracks,
  voices,
  type Grid,
  type Track,
} from "./tracks"
import { Sleeve } from "./CountInArt"
import "./CountInPage.css"

export function CountInPage() {
  return (
    <div className="cin">
      <Routes>
        <Route index element={<RoomPage />} />
        <Route path="sequencer" element={<SequencerPage />} />
        <Route path="press" element={<PressPage />} />
      </Routes>
    </div>
  )
}

function sameTitle(value: string) {
  const fold = (text: string) => text.replace(/[“”"']/g, "").replace(/\s+/g, " ").trim().toLowerCase()
  return fold(value) === fold(roomTitle)
}

function Chrome({
  children,
  side,
}: {
  children: ReactNode
  side?: string
}) {
  const caption = side && !sameTitle(side) ? side : roomLine
  return (
    <>
      <header className="cin-bar">
        <Link className="cin-mark" to="/count-in">
          Count In
        </Link>
        <nav className="cin-nav">
          <NavLink to="/count-in" end>
            Listen
          </NavLink>
          <NavLink to="/count-in/sequencer">Sequencer</NavLink>
          <NavLink to="/count-in/press">Press</NavLink>
        </nav>
        <p className="cin-ep">
          “{roomTitle}”
          <span>{caption}</span>
        </p>
      </header>
      {children}
      <Link className="cin-index" to="/">
        Site Recreations
      </Link>
    </>
  )
}

function RoomPage() {
  const navigate = useNavigate()
  return (
    <Chrome>
      <main className="cin-room">
        <button
          className="cin-cover"
          type="button"
          onClick={() => navigate("/count-in/sequencer")}
          aria-label="Open the Hall Tone sequencer"
        >
          <Sleeve />
        </button>
      </main>
    </Chrome>
  )
}

function SequencerPage() {
  const [track, setTrack] = useState<Track>(tracks[0])
  const [grid, setGrid] = useState<Grid>(() => cloneGrid(tracks[0].pattern))
  const [bpm, setBpm] = useState(tracks[0].bpm)
  const [playing, setPlaying] = useState(false)
  const [follow, setFollow] = useState(true)
  const [step, setStep] = useState(-1)
  const [bank, setBank] = useState(0)
  const [banks, setBanks] = useState<Grid[]>(() => [
    cloneGrid(tracks[0].pattern),
    emptyGrid(),
    emptyGrid(),
    emptyGrid(),
  ])
  const [clipboard, setClipboard] = useState<Grid | null>(null)
  const [note, setNote] = useState("")
  const engine = useRef<CountInEngine | null>(null)

  useEffect(() => {
    const next = new CountInEngine(grid, bpm)
    next.follow = follow
    next.onStep = (value) => setStep(value)
    engine.current = next
    return () => {
      next.stop()
    }
  }, [])

  useEffect(() => {
    if (!engine.current) return
    engine.current.grid = grid
    engine.current.bpm = bpm
    engine.current.follow = follow
  }, [grid, bpm, follow])

  function loadTrack(next: Track) {
    engine.current?.stop()
    setPlaying(false)
    setStep(-1)
    setTrack(next)
    setBpm(next.bpm)
    const first = cloneGrid(next.pattern)
    setGrid(first)
    setBanks([first, emptyGrid(), emptyGrid(), emptyGrid()])
    setBank(0)
  }

  async function play() {
    if (!engine.current) return
    await engine.current.start()
    setPlaying(true)
    setNote("")
  }

  function stop() {
    engine.current?.stop()
    setPlaying(false)
    setStep(-1)
  }

  function toggleCell(row: number, col: number) {
    setGrid((current) => {
      const next = cloneGrid(current)
      next[row][col] = !next[row][col]
      return next
    })
  }

  function clearAll() {
    const next = emptyGrid()
    setGrid(next)
    setBanks((current) => current.map((item, index) => (index === bank ? next : item)))
  }

  function saveBank(index: number) {
    const nextBanks = banks.map((item, i) => (i === bank ? cloneGrid(grid) : cloneGrid(item)))
    setBanks(nextBanks)
    setBank(index)
    setGrid(cloneGrid(nextBanks[index] ?? emptyGrid()))
  }

  function copyGrid() {
    setClipboard(cloneGrid(grid))
    setNote("Pattern kept on the desk.")
  }

  function pasteGrid() {
    if (!clipboard) return
    setGrid(cloneGrid(clipboard))
    setNote("Pattern pasted.")
  }

  function resetLoop() {
    setGrid(cloneGrid(track.pattern))
    setBpm(track.bpm)
    setNote("Loop returned to the written pattern.")
  }

  async function share() {
    const payload = JSON.stringify({
      track: track.slug,
      bpm,
      pattern: grid,
    })
    try {
      await navigator.clipboard.writeText(payload)
      setNote("Sequence copied as text. Nothing was sent.")
    } catch {
      setNote("Could not copy the sequence.")
    }
  }

  const labels = useMemo(() => Array.from({ length: 16 }, (_, i) => String(i + 1).padStart(2, "0")), [])

  return (
    <Chrome side={`${String(track.number).padStart(2, "0")} · ${track.note}`}>
      <main className="cin-seq">
        <aside className="cin-tracks">
          <p>Tracks</p>
          <ul>
            {tracks.map((item) => (
              <li key={item.slug}>
                <button
                  type="button"
                  className={item.slug === track.slug ? "is-on" : undefined}
                  onClick={() => loadTrack(item)}
                >
                  <span>{item.title}</span>
                  <em>{String(item.number).padStart(2, " ").trim()}</em>
                </button>
              </li>
            ))}
          </ul>
        </aside>
        <section className="cin-board">
          <div className="cin-controls">
            <button type="button" onClick={play} disabled={playing}>
              Play
            </button>
            <button type="button" onClick={stop}>
              Stop
            </button>
            <label className="cin-bpm">
              BPM
              <input
                type="number"
                min={60}
                max={200}
                value={bpm}
                onChange={(event) => setBpm(Number(event.target.value) || 108)}
              />
            </label>
            <button type="button" onClick={clearAll}>
              Clear all
            </button>
            <button type="button" onClick={copyGrid}>
              Copy
            </button>
            <button type="button" onClick={pasteGrid} disabled={!clipboard}>
              Paste
            </button>
            <button type="button" onClick={resetLoop}>
              Reset loop
            </button>
            <button
              type="button"
              className={follow ? "is-on" : undefined}
              onClick={() => setFollow((value) => !value)}
            >
              Follow {follow ? "on" : "off"}
            </button>
            {[0, 1, 2, 3].map((index) => (
              <button
                key={index}
                type="button"
                className={bank === index ? "is-on" : undefined}
                onClick={() => saveBank(index)}
              >
                Pattern 0{index + 1}
              </button>
            ))}
          </div>
          <div className="cin-grid" role="grid" aria-label="Sixteen-step sequencer">
            <div className="cin-head">
              <span className="cin-voice-name">{track.title}</span>
              {labels.map((label, index) => (
                <span
                  key={label}
                  className={step === index ? "is-now" : undefined}
                >
                  {label}
                </span>
              ))}
            </div>
            {voices.map((voice, row) => (
              <div className="cin-row" key={voice.id} role="row">
                <span className="cin-voice-name">{voice.label}</span>
                {grid[row].map((on, col) => (
                  <button
                    key={`${voice.id}-${col}`}
                    type="button"
                    role="gridcell"
                    aria-pressed={on}
                    className={[
                      on ? "is-hit" : "",
                      step === col ? "is-now" : "",
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => toggleCell(row, col)}
                  />
                ))}
              </div>
            ))}
          </div>
          <button className="cin-share" type="button" onClick={share}>
            Share sequence <span aria-hidden="true">↗</span>
          </button>
          {note ? <p className="cin-note">{note}</p> : null}
        </section>
      </main>
    </Chrome>
  )
}

function PressPage() {
  return (
    <Chrome side="Notes on the four loops.">
      <main className="cin-press">
        <p className="cin-press-kicker">The four loops</p>
        <h1>Press</h1>
        <p className="cin-press-lede">Notes on the four short loops written for this room.</p>
        <ul>
          {tracks.map((item) => (
            <li key={item.slug}>
              <strong>
                {String(item.number).padStart(2, "0")} {item.title}
              </strong>
              <span>{item.note}</span>
            </li>
          ))}
        </ul>
        <p>These loops were written for this room. Nothing is sold here.</p>
      </main>
    </Chrome>
  )
}
