import { useEffect, useMemo, useState } from "react"
import { Link, Route, Routes, useParams } from "react-router-dom"
import "@fontsource/ibm-plex-mono/400.css"
import "@fontsource/ibm-plex-mono/500.css"
import "@fontsource/archivo-black"
import "@fontsource/bricolage-grotesque/400.css"
import "@fontsource/bricolage-grotesque/700.css"
import nowSrc from "./assets/now.jpg"
import skySrc from "./assets/sky.jpg"
import portraitSrc from "./assets/portrait.jpg"
import burstSrc from "./assets/burst.jpg"
import ridgeSrc from "./assets/ridge.jpg"
import floodSrc from "./assets/flood.jpg"
import { projects, talks, type Project } from "./projects"
import "./PlyPage.css"

const images: Record<string, string> = { ridge: ridgeSrc, flood: floodSrc }

const SLOGAN = "I KEEP DIGITAL WORK\nCLOSE TO THE HAND."
const CLOSE = "MAKE IT SO\nA PERSON CAN\nHOLD IT."
const ASK = "LET US MAKE A\nQUIET, USEFUL\nTHING."
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%^*><256"

function pad(n: number, w = 4) {
  return String(Math.max(0, Math.round(n))).padStart(w, "0")
}

function useClock() {
  const [text, setText] = useState("")
  useEffect(() => {
    const tick = () => {
      const now = new Date()
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Shanghai",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(now)
      setText(`GMT+8 CN  ${parts}`)
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return text
}

function useScramble(text: string, on: boolean) {
  const [shown, setShown] = useState(text)
  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (!on || reduced) {
      setShown(text)
      return
    }
    const id = window.setInterval(() => {
      setShown(
        text
          .split("")
          .map((ch) => {
            if (ch === " " || ch === "\n") return ch
            return Math.random() < 0.16
              ? GLYPHS[Math.floor(Math.random() * GLYPHS.length)]
              : ch
          })
          .join(""),
      )
    }, 140)
    return () => window.clearInterval(id)
  }, [on, text])
  return shown
}

function CursorMark() {
  return (
    <svg className="ply-cursor" viewBox="0 0 64 72" aria-hidden="true">
      <defs>
        <linearGradient id="ply-cursor-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8ec8ff" />
          <stop offset="1" stopColor="#2b7fe0" />
        </linearGradient>
      </defs>
      <path
        d="M8 4 L56 36 L30 40 L22 68 Z"
        fill="url(#ply-cursor-g)"
        stroke="#1a4f9a"
        strokeWidth="1.2"
      />
    </svg>
  )
}

function Stickers() {
  return (
    <div className="ply-stickers" aria-hidden="true">
      <svg className="ply-sticker ply-sticker-scribble" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="28" fill="#7ad89a" />
        <path
          d="M22 44 C30 28, 50 28, 58 42"
          fill="none"
          stroke="#14351f"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      <svg className="ply-sticker ply-sticker-coin" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="26" fill="#ffa3a3" />
        <circle cx="32" cy="32" r="10" fill="none" stroke="#7a2a2a" strokeWidth="3" />
      </svg>
      <span className="ply-sticker ply-sticker-stamp">PLY</span>
    </div>
  )
}

function Chrome({
  theme,
  sound,
  section,
  onTheme,
  onSound,
  onJump,
}: {
  theme: "A" | "B"
  sound: boolean
  section: "home" | "work" | "close" | "contact" | "case"
  onTheme: () => void
  onSound: () => void
  onJump: (id: string) => void
}) {
  return (
    <header className="ply-chrome">
      <button className="ply-word" type="button" onClick={() => onJump("top")}>
        PLY.STUDIO
      </button>
      <nav className="ply-nav">
        <button
          className={section === "work" ? "is-on" : undefined}
          type="button"
          onClick={() => onJump("work")}
        >
          Work
        </button>
        <button
          className={section === "contact" ? "is-on" : undefined}
          type="button"
          onClick={() => onJump("contact")}
        >
          Contact
        </button>
        <button type="button" onClick={onTheme}>
          Theme[{theme}]
        </button>
        <button type="button" onClick={onSound}>
          Sound[{sound ? "+" : "/"}]
        </button>
      </nav>
    </header>
  )
}

function Meter({ x, y, clock }: { x: number; y: number; clock: string }) {
  return (
    <div className="ply-meter">
      <p className="ply-clock">{clock}</p>
      <p className="ply-xy">
        {pad(x)} X&nbsp;&nbsp;{pad(y)} Y
      </p>
      <svg className="ply-globe" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r="13" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <ellipse cx="18" cy="18" rx="6" ry="13" fill="none" stroke="currentColor" strokeWidth="1.2" />
        <path d="M5 18 H31 M18 5 C12 12 12 24 18 31 M18 5 C24 12 24 24 18 31" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

function Tile({ project }: { project: Project }) {
  return (
    <Link className={`ply-tile ply-tile-${project.kind}`} to={`/ply/${project.slug}`}>
      <span className="ply-tag">{project.tag}</span>
      {project.kind === "image" && (
        <img src={images[project.slug]} alt="" />
      )}
      {project.kind === "lamp" && (
        <div className="ply-lamp">
          <div className="ply-lamp-pill">
            <span>Lamp</span>
            <i>Mono</i>
          </div>
        </div>
      )}
      {project.kind === "harbour" && (
        <div className="ply-harbour">
          <strong>Harbour Notes</strong>
          <em>2020–2022</em>
        </div>
      )}
      <span className="ply-tile-name">{project.name}</span>
      <span className="ply-tile-years">{project.years}</span>
    </Link>
  )
}

function Home({
  theme,
  sound,
  setTheme,
  setSound,
  xy,
  clock,
}: {
  theme: "A" | "B"
  sound: boolean
  setTheme: (t: "A" | "B") => void
  setSound: (v: boolean) => void
  xy: { x: number; y: number }
  clock: string
}) {
  const [section, setSection] = useState<"home" | "work" | "close" | "contact">("home")
  const [booting, setBooting] = useState(true)
  const slogan = useScramble(SLOGAN, sound)
  const close = useScramble(CLOSE, sound)
  const ask = useScramble(ASK, sound)

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) {
      setBooting(false)
      return
    }
    const id = window.setTimeout(() => setBooting(false), 700)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY + window.innerHeight * 0.4
      const contact = document.getElementById("contact")
      const close = document.getElementById("close")
      const work = document.getElementById("work")
      if (contact && y >= contact.offsetTop) setSection("contact")
      else if (close && y >= close.offsetTop) setSection("close")
      else if (work && y >= work.offsetTop) setSection("work")
      else setSection("home")
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  const jump = (id: string) => {
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: "smooth" })
      return
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" })
  }

  const ridge = projects[0]
  const rest = projects.slice(1)
  const featured = useMemo(() => rest.filter((p) => p.kind !== "harbour"), [])
  const harbour = rest.find((p) => p.kind === "harbour")

  return (
    <div className={`ply ${theme === "B" ? "is-b" : ""} ${booting ? "is-booting" : ""} ${section === "close" ? "is-dark" : ""}`}>
      {booting && (
        <div className="ply-boot" aria-hidden="true">
          <span />
        </div>
      )}
      <Chrome
        theme={theme}
        sound={sound}
        section={section}
        onTheme={() => setTheme(theme === "A" ? "B" : "A")}
        onSound={() => setSound(!sound)}
        onJump={jump}
      />
      <Meter x={xy.x} y={xy.y} clock={clock} />

      <section id="top" className="ply-hero">
        <img className="ply-hero-img" src={nowSrc} alt="" />
        {theme === "B" && <Stickers />}
        <CursorMark />
        <p className="ply-role">Systems & surfaces</p>
        <p className="ply-kicker">Hold the system. Soften the edge.</p>
        <p className="ply-bio">
          I’m Sable Orr. I lead careful tools at a small studio, and I make the instruments I wish I had at the desk.
        </p>
        <h1 className="ply-slogan">{slogan}</h1>
      </section>

      <section id="about" className="ply-about">
        <img className="ply-portrait" src={portraitSrc} alt="A portrait of Sable Orr, a fictional person invented for this study." />
        <div className="ply-about-copy">
          <h2>I look for the next useful tool, and I like it when the interface still feels made.</h2>
          <p>
            I am building Ridge Ledger, and earlier work sits in Harbour Notes, Lamp Mono, and Flood Marks. The desk, the words, and the pictures are our own.
          </p>
        </div>
      </section>

      <section id="work" className="ply-work">
        <Tile project={ridge} />
        <div className="ply-work-pair">
          {featured.map((project) => (
            <Tile key={project.slug} project={project} />
          ))}
        </div>
        {harbour && <Tile project={harbour} />}
        <div className="ply-talks">
          {talks.map((talk) => (
            <article key={talk.id} className={`ply-talk ply-talk-${talk.kind}`}>
              <h3>{talk.title}</h3>
              <p>{talk.line}</p>
              <span>{talk.year}</span>
            </article>
          ))}
        </div>
      </section>

      <section id="close" className="ply-close">
        <img src={burstSrc} alt="" />
        <h2>{close}</h2>
      </section>

      <section id="contact" className="ply-contact">
        <img className="ply-contact-sky" src={skySrc} alt="" />
        <h2>{ask}</h2>
        <p className="ply-mail">hello@ply.studio</p>
        <p className="ply-links">
          <Link to="/">Index</Link>
          <span>Note</span>
          <span>Desk</span>
        </p>
        <p className="ply-copy">PLY (C) 2026</p>
      </section>
    </div>
  )
}

function Case({
  theme,
  sound,
  setTheme,
  setSound,
  xy,
  clock,
}: {
  theme: "A" | "B"
  sound: boolean
  setTheme: (t: "A" | "B") => void
  setSound: (v: boolean) => void
  xy: { x: number; y: number }
  clock: string
}) {
  const { slug = "" } = useParams()
  const project = projects.find((item) => item.slug === slug)
  if (!project) {
    return (
      <div className="ply ply-case-missing">
        <p>No study under that name.</p>
        <Link to="/ply">Back to Ply</Link>
      </div>
    )
  }
  return (
    <div className={`ply ply-case ${theme === "B" ? "is-b" : ""}`}>
      <Chrome
        theme={theme}
        sound={sound}
        section="case"
        onTheme={() => setTheme(theme === "A" ? "B" : "A")}
        onSound={() => setSound(!sound)}
        onJump={(id) => {
          window.location.assign(id === "contact" ? "/ply#contact" : id === "work" ? "/ply#work" : "/ply")
        }}
      />
      <Meter x={xy.x} y={xy.y} clock={clock} />
      <article className="ply-case-body">
        <p className="ply-case-kicker">{project.tag}</p>
        <h1>{project.name}</h1>
        <p className="ply-case-years">{project.years}</p>
        <p className="ply-case-lede">{project.lede}</p>
        {project.kind === "image" && <img src={images[project.slug]} alt="" />}
        {project.kind === "lamp" && (
          <div className="ply-lamp ply-lamp-case">
            <div className="ply-lamp-pill">
              <span>Lamp</span>
              <i>Mono</i>
            </div>
          </div>
        )}
        {project.kind === "harbour" && (
          <div className="ply-harbour ply-harbour-case">
            <strong>Harbour Notes</strong>
          </div>
        )}
        <p>{project.body}</p>
        <Link className="ply-back" to="/ply">
          Back to the desk
        </Link>
      </article>
    </div>
  )
}

export function PlyPage() {
  const [theme, setTheme] = useState<"A" | "B">("A")
  const [sound, setSound] = useState(false)
  const [xy, setXy] = useState({ x: 0, y: 0 })
  const clock = useClock()

  useEffect(() => {
    const onMove = (event: MouseEvent) => setXy({ x: event.clientX, y: event.clientY })
    window.addEventListener("mousemove", onMove)
    return () => window.removeEventListener("mousemove", onMove)
  }, [])

  const shared = { theme, sound, setTheme, setSound, xy, clock }

  return (
    <Routes>
      <Route path="/" element={<Home {...shared} />} />
      <Route path=":slug" element={<Case {...shared} />} />
    </Routes>
  )
}
