import { useEffect, useMemo, useRef, useState, type Ref } from "react"
import { Link, Route, Routes, useNavigate, useParams } from "react-router-dom"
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
import { gsap, useStudioLenis, useStudioScroll } from "../studioMotion"
import "./PlyPage.css"

const images: Record<string, string> = { ridge: ridgeSrc, flood: floodSrc }

const SLOGAN = "I KEEP\nDIGITAL WORK\nCLOSE TO THE HAND."
const CLOSE = "MAKE IT SO\nA PERSON CAN\nHOLD IT."
const ASK = "LET US MAKE A\nQUIET, USEFUL\nTHING."
const ROLE = "Systems &\nsurfaces"
const KICKER = "Hold the system.\nSoften the edge."
const BIO =
  "I’m Sable Orr. I lead careful tools at a small studio, and I make the instruments I wish I had at the desk."
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ#%^*><256?@$+=/\\"
const SOUND_MARKS = ["+", "|", "/", "-", "\\"]

type Glyph = { ch: string; tint?: "lime" | "gold" }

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

function prefersReduce() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

function useCursorFollow() {
  const cursorRef = useRef<SVGSVGElement>(null)
  const target = useRef({ x: 0, y: 0 })
  const pos = useRef({ x: 0, y: 0 })
  const armedRef = useRef(false)
  const [armed, setArmed] = useState(false)

  useEffect(() => {
    if (prefersReduce()) return
    let raf = 0
    const loop = () => {
      const el = cursorRef.current
      pos.current.x += (target.current.x - pos.current.x) * 0.2
      pos.current.y += (target.current.y - pos.current.y) * 0.2
      if (el && armedRef.current) {
        el.style.left = `${pos.current.x}px`
        el.style.top = `${pos.current.y}px`
      }
      raf = window.requestAnimationFrame(loop)
    }
    const onMove = (event: MouseEvent) => {
      target.current = { x: event.clientX, y: event.clientY }
      if (!armedRef.current) {
        pos.current = { x: event.clientX, y: event.clientY }
        armedRef.current = true
        setArmed(true)
      }
    }
    const onLeave = () => {
      armedRef.current = false
      setArmed(false)
    }
    window.addEventListener("mousemove", onMove)
    document.documentElement.addEventListener("mouseleave", onLeave)
    raf = window.requestAnimationFrame(loop)
    return () => {
      window.removeEventListener("mousemove", onMove)
      document.documentElement.removeEventListener("mouseleave", onLeave)
      window.cancelAnimationFrame(raf)
    }
  }, [])

  return { cursorRef, armed }
}

function useScramble(text: string, on: boolean) {
  const base = useMemo<Glyph[]>(() => text.split("").map((ch) => ({ ch })), [text])
  const [shown, setShown] = useState<Glyph[]>(base)

  useEffect(() => {
    setShown(base)
    if (!on || prefersReduce()) return
    const id = window.setInterval(() => {
      setShown(
        text.split("").map((ch) => {
          if (ch === " " || ch === "\n") return { ch }
          if (Math.random() < 0.26) {
            return {
              ch: GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
              tint: Math.random() < 0.68 ? "lime" : "gold",
            }
          }
          return { ch }
        }),
      )
    }, 80)
    return () => window.clearInterval(id)
  }, [on, text, base])

  return shown
}

function useSoundMark(on: boolean) {
  const [mark, setMark] = useState("/")
  useEffect(() => {
    if (!on || prefersReduce()) {
      setMark(on ? "+" : "/")
      return
    }
    let i = 0
    const id = window.setInterval(() => {
      i = (i + 1) % SOUND_MARKS.length
      setMark(SOUND_MARKS[i])
    }, 220)
    return () => window.clearInterval(id)
  }, [on])
  return mark
}

function glyphsOf(glyphs: Glyph[]) {
  return glyphs.map((g, i) =>
    g.ch === "\n" ? (
      "\n"
    ) : g.tint ? (
      <span key={i} className={`ply-tint ply-tint-${g.tint}`}>
        {g.ch}
      </span>
    ) : (
      <span key={i}>{g.ch}</span>
    ),
  )
}

function splitGlyphLines(glyphs: Glyph[]) {
  const lines: Glyph[][] = [[]]
  for (const g of glyphs) {
    if (g.ch === "\n") lines.push([])
    else lines[lines.length - 1].push(g)
  }
  return lines
}

function Crosshairs() {
  return (
    <div className="ply-crosses" aria-hidden="true">
      <i style={{ left: "25%", top: "25%" }} />
      <i style={{ left: "50%", top: "25%" }} />
      <i style={{ left: "75%", top: "25%" }} />
      <i style={{ left: "25%", top: "50%" }} />
      <i style={{ left: "50%", top: "50%" }} />
      <i style={{ left: "75%", top: "50%" }} />
      <i style={{ left: "25%", top: "75%" }} />
      <i style={{ left: "50%", top: "75%" }} />
      <i style={{ left: "75%", top: "75%" }} />
    </div>
  )
}

function CursorMark({
  cursorRef,
  armed,
}: {
  cursorRef?: Ref<SVGSVGElement>
  armed?: boolean
}) {
  return (
    <svg
      ref={cursorRef}
      className={armed ? "ply-cursor is-follow" : "ply-cursor"}
      viewBox="0 0 88 96"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ply-cursor-g" x1="0.15" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#9fd2ff" />
          <stop offset="0.45" stopColor="#3e8ff0" />
          <stop offset="1" stopColor="#1b5cbc" />
        </linearGradient>
        <linearGradient id="ply-cursor-s" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#d7eeff" />
          <stop offset="1" stopColor="#5aa3f0" />
        </linearGradient>
      </defs>
      <path
        d="M10 6 L78 52 L44 56 L32 90 Z"
        fill="url(#ply-cursor-g)"
        stroke="#163e86"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M10 6 L44 56 L32 90" fill="url(#ply-cursor-s)" opacity="0.45" />
    </svg>
  )
}

function Stickers() {
  return (
    <div className="ply-stickers" aria-hidden="true">
      <svg className="ply-sticker ply-sticker-hold" viewBox="0 0 140 90">
        <path
          d="M8 48 C18 12, 52 8, 78 22 C104 8, 132 20, 128 48 C136 78, 96 86, 70 74 C44 90, 6 78, 8 48 Z"
          fill="#b6f531"
          stroke="#1d3a10"
          strokeWidth="2.2"
        />
        <path
          d="M28 52 C40 34, 52 34, 58 50 M52 38 C60 30, 78 36, 74 54 M86 36 C92 58, 108 52, 114 40"
          fill="none"
          stroke="#16330d"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
      <svg className="ply-sticker ply-sticker-seal" viewBox="0 0 90 90">
        <circle cx="45" cy="45" r="40" fill="#d9c4a0" />
        <circle cx="45" cy="45" r="34" fill="none" stroke="#6b5130" strokeWidth="2" />
        <circle cx="45" cy="45" r="28" fill="none" stroke="#6b5130" strokeWidth="1.2" strokeDasharray="2 3" />
        <text
          x="45"
          y="42"
          textAnchor="middle"
          fill="#4a351c"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="11"
          letterSpacing="2"
        >
          PLY
        </text>
        <text
          x="45"
          y="56"
          textAnchor="middle"
          fill="#4a351c"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="7"
          letterSpacing="1.4"
        >
          STUDIO
        </text>
      </svg>
      <svg className="ply-sticker ply-sticker-scribble" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r="30" fill="#7ad89a" />
        <path
          d="M20 46 C30 26, 52 26, 62 46"
          fill="none"
          stroke="#14351f"
          strokeWidth="4.2"
          strokeLinecap="round"
        />
      </svg>
      <svg className="ply-sticker ply-sticker-coin" viewBox="0 0 64 64">
        <circle cx="32" cy="32" r="27" fill="#ffa3a3" />
        <circle cx="32" cy="32" r="11" fill="none" stroke="#7a2a2a" strokeWidth="3.2" />
      </svg>
      <span className="ply-sticker ply-sticker-stamp">PLY</span>
      <span className="ply-sticker ply-sticker-ticket">DESK</span>
      <svg className="ply-sticker ply-sticker-star" viewBox="0 0 48 48">
        <polygon
          points="24,2 29,17 45,18 32,28 36,44 24,35 12,44 16,28 3,18 19,17"
          fill="#fff3a1"
          stroke="#7a5b10"
          strokeWidth="1.4"
          strokeLinejoin="round"
        />
      </svg>
      <svg className="ply-sticker ply-sticker-tape" viewBox="0 0 120 36">
        <path d="M4 8 H116 L112 28 H8 Z" fill="#f4e7c8" stroke="#c9b48a" strokeWidth="1" />
        <path d="M18 14 H102 M18 22 H90" stroke="#d7c49a" strokeWidth="1" />
      </svg>
      <svg className="ply-sticker ply-sticker-pin" viewBox="0 0 28 44">
        <circle cx="14" cy="12" r="10" fill="#ff5a3a" stroke="#7a1c10" strokeWidth="1.4" />
        <circle cx="14" cy="12" r="4" fill="#fff" />
        <path d="M14 22 V40" stroke="#4a2a22" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
      <svg className="ply-sticker ply-sticker-stone" viewBox="0 0 70 44">
        <ellipse cx="35" cy="24" rx="28" ry="14" fill="#cfc8be" stroke="#4d4740" strokeWidth="1.8" />
        <path d="M20 24 C28 18, 40 18, 50 24" fill="none" stroke="#8a837a" strokeWidth="1.4" />
      </svg>
      <svg className="ply-sticker ply-sticker-burst" viewBox="0 0 40 40">
        <path
          d="M20 2 L23 15 L36 12 L26 22 L38 28 L24 28 L26 38 L20 30 L14 38 L16 28 L2 28 L14 22 L4 12 L17 15 Z"
          fill="#c0fe04"
          stroke="#2a3d00"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  )
}

function Signature() {
  return (
    <svg className="ply-sign" viewBox="0 0 220 90" aria-hidden="true">
      <path
        d="M8 58 C28 18, 48 18, 58 50 C62 20, 86 16, 96 48 C108 22, 140 20, 158 44 C170 18, 200 28, 212 14"
        fill="none"
        stroke="#c0fe04"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M84 62 C96 78, 128 76, 148 58"
        fill="none"
        stroke="#c0fe04"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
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
  const themeGlyphs = useScramble(`THEME[${theme}]`, sound)
  const mark = useSoundMark(sound)
  const soundGlyphs = useScramble(`SOUND[${mark}]`, sound)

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
          {glyphsOf(themeGlyphs)}
        </button>
        <button type="button" onClick={onSound}>
          {glyphsOf(soundGlyphs)}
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
        <path
          d="M5 18 H31 M18 5 C12 12 12 24 18 31 M18 5 C24 12 24 24 18 31"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
        />
      </svg>
    </div>
  )
}

function Tile({ project, featured = false }: { project: Project; featured?: boolean }) {
  return (
    <Link
      className={`ply-tile ply-tile-${project.kind}${featured ? " is-featured" : ""}`}
      to={`/ply/${project.slug}`}
    >
      <span className="ply-tile-media">
        <span className="ply-tag">{project.tag}</span>
        {project.kind === "image" && <img src={images[project.slug]} alt="" />}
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
          </div>
        )}
      </span>
      <span className="ply-tile-meta">
        <span className="ply-tile-name">{project.name}</span>
        <span className="ply-tile-years">{project.years}</span>
      </span>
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
  cursorRef,
  cursorArmed,
}: {
  theme: "A" | "B"
  sound: boolean
  setTheme: (t: "A" | "B") => void
  setSound: (v: boolean) => void
  xy: { x: number; y: number }
  clock: string
  cursorRef: Ref<SVGSVGElement>
  cursorArmed: boolean
}) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [section, setSection] = useState<"home" | "work" | "close" | "contact">("home")
  const [booting, setBooting] = useState(true)
  const bootStarted = useRef(Date.now())
  const bootTimers = useRef<number[]>([])
  const slogan = useScramble(SLOGAN, sound)
  const close = useScramble(CLOSE, sound)
  const ask = useScramble(ASK, sound)
  const role = useScramble(ROLE, sound)
  const kicker = useScramble(KICKER, sound)
  const bio = useScramble(BIO, sound)
  const mail = useScramble("hello@ply.studio", sound)
  const askLines = splitGlyphLines(ask)

  const finishBoot = () => {
    const wait = Math.max(0, 740 - (Date.now() - bootStarted.current))
    bootTimers.current.push(window.setTimeout(() => setBooting(false), wait))
  }

  useEffect(() => {
    if (prefersReduce()) {
      setBooting(false)
      return
    }
    bootTimers.current.push(window.setTimeout(() => setBooting(false), 1100))
    return () => bootTimers.current.forEach((id) => window.clearTimeout(id))
  }, [])

  useEffect(() => {
    if (booting) return
    const hash = window.location.hash.replace("#", "")
    if (hash === "work" || hash === "contact") {
      document.getElementById(hash)?.scrollIntoView({ behavior: "auto", block: "start" })
    }
  }, [booting])

  useEffect(() => {
    const onScroll = () => {
      // Probe the sticky chrome, not mid-viewport, so ink flips when the
      // close band actually reaches the header.
      const probe = 56
      const topOf = (id: string) => {
        const el = document.getElementById(id)
        return el ? el.getBoundingClientRect().top : Number.POSITIVE_INFINITY
      }
      if (topOf("contact") <= probe) setSection("contact")
      else if (topOf("close") <= probe) setSection("close")
      else if (topOf("work") <= probe) setSection("work")
      else setSection("home")
    }
    onScroll()
    window.addEventListener("scroll", onScroll, { passive: true })
    return () => window.removeEventListener("scroll", onScroll)
  }, [])

  useStudioScroll(rootRef, () => {
    gsap.fromTo(
      ".ply-hero-img",
      { y: 0 },
      {
        y: 72,
        ease: "none",
        scrollTrigger: {
          trigger: ".ply-hero",
          start: "top top",
          end: "bottom top",
          scrub: 0.5,
        },
      },
    )
    gsap.utils.toArray<HTMLElement>(".ply-tile, .ply-talk").forEach((el) => {
      gsap.fromTo(
        el,
        { y: 28, opacity: 0.72 },
        {
          y: 0,
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            end: "top 68%",
            scrub: 0.45,
          },
        },
      )
    })
  }, [])

  const jump = (id: string) => {
    const reduced = prefersReduce()
    if (id === "top") {
      window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" })
      return
    }
    document.getElementById(id)?.scrollIntoView({
      behavior: reduced ? "auto" : "smooth",
      block: "start",
    })
  }

  const ridge = projects[0]
  const rest = projects.slice(1)
  const pair = useMemo(() => rest.filter((p) => p.kind !== "harbour"), [])
  const harbour = rest.find((p) => p.kind === "harbour")

  return (
    <div
      ref={rootRef}
      className={`ply ${theme === "B" ? "is-b" : ""} ${booting ? "is-booting" : ""} ${section === "close" ? "is-dark" : ""} ${cursorArmed ? "is-cursor" : ""}`}
    >
      {booting && (
        <div className="ply-boot" aria-hidden="true">
          <div className="ply-boot-track">
            <span />
          </div>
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
        <img
          className="ply-hero-img"
          src={nowSrc}
          alt=""
          onLoad={finishBoot}
        />
        <Crosshairs />
        {theme === "B" && <Stickers />}
        <CursorMark cursorRef={cursorRef} armed={cursorArmed} />
        <p className="ply-role">{glyphsOf(role)}</p>
        <p className="ply-kicker">{glyphsOf(kicker)}</p>
        <p className="ply-bio">{glyphsOf(bio)}</p>
        <h1 className="ply-slogan">{glyphsOf(slogan)}</h1>
      </section>

      <section id="about" className="ply-about">
        <Crosshairs />
        <div className="ply-portrait-wrap">
          <Signature />
          <img
            className="ply-portrait"
            src={portraitSrc}
            alt="A portrait of Sable Orr, a fictional person invented for this study."
          />
        </div>
        <div className="ply-about-copy">
          <h2>I look for the next useful tool, and I like it when the interface still feels made.</h2>
          <p>
            I am building Ridge Ledger, and earlier work sits in Harbour Notes, Lamp Mono, and Flood Marks. The desk, the words, and the pictures are our own.
          </p>
        </div>
      </section>

      <section id="work" className="ply-work">
        <Crosshairs />
        <Tile project={ridge} featured />
        <div className="ply-work-pair">
          {pair.map((project) => (
            <Tile key={project.slug} project={project} />
          ))}
        </div>
        {harbour && <Tile project={harbour} />}
        <div className="ply-talks">
          {talks.map((talk) => (
            <article key={talk.id} className="ply-talk">
              <div className={`ply-talk-media ply-talk-${talk.kind}`}>
                <p>{talk.line}</p>
              </div>
              <span className="ply-tile-meta">
                <h3 className="ply-tile-name">{talk.title}</h3>
                <span className="ply-tile-years">{talk.year}</span>
              </span>
            </article>
          ))}
        </div>
      </section>

      <section id="close" className="ply-close">
        <img src={burstSrc} alt="" />
        <Crosshairs />
        <h2>{glyphsOf(close)}</h2>
      </section>

      <section id="contact" className="ply-contact">
        <img className="ply-contact-sky" src={skySrc} alt="" />
        <Crosshairs />
        {theme === "B" && <Stickers />}
        <h2 className="ply-ask">
          <span className="ply-ask-a">{glyphsOf(askLines[0] ?? [])}</span>
          <span className="ply-ask-b">{glyphsOf(askLines[1] ?? [])}</span>
          <span className="ply-ask-c">{glyphsOf(askLines[2] ?? [])}</span>
        </h2>
        <div className="ply-contact-bar">
          <p className="ply-mail">
            <a href="mailto:hello@ply.studio">{glyphsOf(mail)}</a>
          </p>
          <p className="ply-links">
            <Link to="/">Index</Link>
            <span>Note</span>
            <span>Desk</span>
          </p>
        </div>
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
  cursorRef,
  cursorArmed,
}: {
  theme: "A" | "B"
  sound: boolean
  setTheme: (t: "A" | "B") => void
  setSound: (v: boolean) => void
  xy: { x: number; y: number }
  clock: string
  cursorRef: Ref<SVGSVGElement>
  cursorArmed: boolean
}) {
  const { slug = "" } = useParams()
  const navigate = useNavigate()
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
    <div className={`ply ply-case ${theme === "B" ? "is-b" : ""} ${cursorArmed ? "is-cursor" : ""}`}>
      <Chrome
        theme={theme}
        sound={sound}
        section="case"
        onTheme={() => setTheme(theme === "A" ? "B" : "A")}
        onSound={() => setSound(!sound)}
        onJump={(id) => {
          if (id === "contact") navigate("/ply#contact")
          else if (id === "work") navigate("/ply#work")
          else navigate("/ply")
        }}
      />
      <Meter x={xy.x} y={xy.y} clock={clock} />
      <CursorMark cursorRef={cursorRef} armed={cursorArmed} />
      <article className="ply-case-body">
        <Crosshairs />
        <div className="ply-case-copy">
          <p className="ply-case-kicker">{project.tag}</p>
          <h1>{project.name}</h1>
          <p className="ply-case-years">{project.years}</p>
          <p className="ply-case-lede">{project.lede}</p>
          <p>{project.body}</p>
        </div>
        {project.kind === "image" && (
          <img className="ply-case-plate" src={images[project.slug]} alt="" />
        )}
        {project.kind === "lamp" && (
          <div className="ply-lamp ply-case-plate">
            <div className="ply-lamp-pill">
              <span>Lamp</span>
              <i>Mono</i>
            </div>
          </div>
        )}
        {project.kind === "harbour" && (
          <div className="ply-harbour ply-case-plate">
            <strong>Harbour Notes</strong>
          </div>
        )}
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
  const { cursorRef, armed: cursorArmed } = useCursorFollow()
  useStudioLenis()

  useEffect(() => {
    const onMove = (event: MouseEvent) => setXy({ x: event.clientX, y: event.clientY })
    window.addEventListener("mousemove", onMove)
    return () => window.removeEventListener("mousemove", onMove)
  }, [])

  const shared = { theme, sound, setTheme, setSound, xy, clock, cursorRef, cursorArmed }

  return (
    <Routes>
      <Route path="/" element={<Home {...shared} />} />
      <Route path=":slug" element={<Case {...shared} />} />
    </Routes>
  )
}
