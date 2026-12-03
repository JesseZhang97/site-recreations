import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { useBraePlates, type BraePlates } from "./braeTextures"

const PAGE_W = 1024
const PAGE_H = 640

function makePaper(base?: HTMLCanvasElement | null) {
  const canvas = document.createElement("canvas")
  canvas.width = PAGE_W
  canvas.height = PAGE_H
  const ctx = canvas.getContext("2d")
  if (!ctx) return canvas
  if (base) ctx.drawImage(base, 0, 0, PAGE_W, PAGE_H)
  else {
    ctx.fillStyle = "#f3ead8"
    ctx.fillRect(0, 0, PAGE_W, PAGE_H)
  }
  ctx.fillStyle = "rgba(243, 234, 216, 0.55)"
  ctx.fillRect(0, 0, PAGE_W, PAGE_H)
  ctx.strokeStyle = "rgba(90, 70, 48, 0.16)"
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(PAGE_W / 2, 18)
  ctx.lineTo(PAGE_W / 2, PAGE_H - 18)
  ctx.stroke()
  return canvas
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const paragraphs = text.split("\n")
  const lines: string[] = []
  for (const para of paragraphs) {
    if (para === "") {
      lines.push("")
      continue
    }
    const words = para.split(" ")
    let line = ""
    for (const word of words) {
      const next = line ? `${line} ${word}` : word
      if (ctx.measureText(next).width > maxWidth && line) {
        lines.push(line)
        line = word
      } else line = next
    }
    lines.push(line)
  }
  return lines
}

function drawLetter(
  canvas: HTMLCanvasElement,
  text: string,
  caret: number,
  focused: boolean,
  tick: number,
  paper: HTMLCanvasElement,
) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  ctx.clearRect(0, 0, PAGE_W, PAGE_H)
  ctx.drawImage(paper, 0, 0)
  ctx.fillStyle = "#1a1612"
  ctx.font = "400 36px 'Source Serif 4', 'Times New Roman', serif"
  ctx.textBaseline = "top"

  const colW = PAGE_W / 2 - 64
  const leftX = 36
  const rightX = PAGE_W / 2 + 36
  const top = 40
  const lineH = 48
  const rows = Math.floor((PAGE_H - top - 28) / lineH)
  const lines = wrapLines(ctx, text, colW)

  const drawLine = (line: string, index: number) => {
    const page = Math.floor(index / rows)
    const row = index % rows
    if (page > 1) return
    const x = page === 0 ? leftX : rightX
    ctx.fillText(line, x, top + row * lineH)
  }
  lines.forEach(drawLine)

  if (focused && Math.floor(tick / 0.52) % 2 === 0) {
    const before = wrapLines(ctx, text.slice(0, caret), colW)
    const rowIndex = Math.max(0, before.length - 1)
    const page = Math.floor(rowIndex / rows)
    const row = rowIndex % rows
    if (page <= 1) {
      const x0 = page === 0 ? leftX : rightX
      const last = before[before.length - 1] ?? ""
      const x = x0 + ctx.measureText(last).width + 1
      const y = top + row * lineH
      ctx.fillStyle = "#1a1612"
      ctx.fillRect(x, y, 1.5, 30)
    }
  }

  if (!text && !focused) {
    ctx.fillStyle = "rgba(42, 36, 28, 0.32)"
    ctx.font = "italic 400 32px 'Source Serif 4', 'Times New Roman', serif"
    ctx.fillText("Write to the house…", leftX, top)
  }
}

function Notebook({
  plates,
  text,
  caret,
  focused,
  onFocus,
}: {
  plates: BraePlates
  text: string
  caret: number
  focused: boolean
  onFocus: () => void
}) {
  const paper = useMemo(() => makePaper(plates.paper.image as HTMLCanvasElement | undefined), [plates.paper])
  const canvas = useMemo(() => {
    const c = document.createElement("canvas")
    c.width = PAGE_W
    c.height = PAGE_H
    return c
  }, [])
  const texture = useMemo(() => {
    const t = new THREE.Texture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 4
    t.needsUpdate = true
    return t
  }, [canvas])
  const tick = useRef(0)

  useFrame((_, dt) => {
    tick.current += dt
    drawLetter(canvas, text, caret, focused, tick.current, paper)
    texture.needsUpdate = true
  })

  return (
    <mesh
      position={[-0.08, 0.785, 0.06]}
      rotation={[-Math.PI / 2, 0, 0.12]}
      onPointerDown={(e) => {
        e.stopPropagation()
        onFocus()
      }}
    >
      <planeGeometry args={[0.72, 0.46]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  )
}

function DeskRoom({
  plates,
  text,
  caret,
  focused,
  onFocus,
  motion,
}: {
  plates: BraePlates
  text: string
  caret: number
  focused: boolean
  onFocus: () => void
  motion: boolean
}) {
  const { camera } = useThree()
  const look = useRef({ x: 0, y: 0 })
  const target = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const el = camera as THREE.PerspectiveCamera
    el.fov = focused ? 34 : 36
    el.updateProjectionMatrix()
  }, [camera, focused])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      if (!motion) return
      const nx = (e.clientX / window.innerWidth) * 2 - 1
      const ny = (e.clientY / window.innerHeight) * 2 - 1
      target.current.x = THREE.MathUtils.clamp(nx, -1, 1) * 0.08
      target.current.y = THREE.MathUtils.clamp(ny, -1, 1) * 0.04
    }
    window.addEventListener("pointermove", onMove)
    return () => window.removeEventListener("pointermove", onMove)
  }, [motion])

  useFrame((_, dt) => {
    look.current.x = THREE.MathUtils.damp(look.current.x, motion ? target.current.x : 0, 4, dt)
    look.current.y = THREE.MathUtils.damp(look.current.y, motion ? target.current.y : 0, 4, dt)
    const close = focused ? 1 : 0
    const z = THREE.MathUtils.damp(camera.position.z, 1.55 - close * 0.22, 3, dt)
    const y = THREE.MathUtils.damp(camera.position.y, 1.22 + close * 0.08, 3, dt)
    const x = THREE.MathUtils.damp(camera.position.x, -0.05 + look.current.x * 0.12, 3, dt)
    camera.position.set(x, y, z)
    camera.lookAt(0.5 + look.current.x * 0.2, 0.78 - close * 0.06 - look.current.y * 0.12, 0.05 - close * 0.15)
  })

  return (
    <group>
      <hemisphereLight args={["#f4e8d0", "#b39474", 1.05]} />
      <ambientLight intensity={0.55} color="#f6ebda" />
      <directionalLight
        position={[4.5, 5.5, -3]}
        intensity={1.7}
        color="#f2d7a4"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={1}
        shadow-camera-far={20}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <pointLight position={[0.9, 1.35, 0.2]} intensity={0.9} color="#f0c989" distance={5} />

      {/* Walls */}
      <mesh position={[-1.85, 1.6, -0.8]} receiveShadow>
        <boxGeometry args={[0.2, 3.4, 4.2]} />
        <meshStandardMaterial map={plates.stoneWarm} color="#e6d3b3" roughness={0.9} />
      </mesh>
      <mesh position={[-0.3, 1.6, -2.15]} receiveShadow>
        <boxGeometry args={[3.2, 3.4, 0.2]} />
        <meshStandardMaterial map={plates.stoneWarm} color="#e6d3b3" roughness={0.9} />
      </mesh>
      <mesh position={[0.95, 1.55, -1.85]} receiveShadow>
        <boxGeometry args={[0.12, 3.2, 0.16]} />
        <meshStandardMaterial color="#3a2e28" roughness={0.45} metalness={0.18} />
      </mesh>
      <mesh position={[3.55, 1.55, -1.85]} receiveShadow>
        <boxGeometry args={[0.12, 3.2, 0.16]} />
        <meshStandardMaterial color="#3a2e28" roughness={0.45} metalness={0.18} />
      </mesh>
      <mesh position={[2.25, 3.1, -1.85]}>
        <boxGeometry args={[2.7, 0.12, 0.16]} />
        <meshStandardMaterial color="#3a2e28" roughness={0.45} metalness={0.18} />
      </mesh>
      <mesh position={[2.25, 1.5, -3.2]}>
        <planeGeometry args={[5.6, 3.6]} />
        <meshBasicMaterial map={plates.hillsLetter} />
      </mesh>
      {/* Floor */}
      <mesh position={[0.8, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8, 6]} />
        <meshStandardMaterial map={plates.floor} color="#e8d7bd" roughness={0.78} />
      </mesh>
      <mesh position={[0.8, 3.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 6]} />
        <meshStandardMaterial color="#efe6d4" roughness={0.9} />
      </mesh>

      {/* Desk */}
      <group position={[0.55, 0, 0.15]}>
        <mesh
          position={[0, 0.74, 0]}
          receiveShadow
          castShadow
          onPointerDown={(e) => {
            e.stopPropagation()
            onFocus()
          }}
        >
          <boxGeometry args={[1.85, 0.07, 0.82]} />
          <meshStandardMaterial map={plates.desk} color="#8a5a32" roughness={0.42} />
        </mesh>
        <mesh position={[-0.78, 0.37, 0.3]} castShadow>
          <boxGeometry args={[0.08, 0.74, 0.08]} />
          <meshStandardMaterial map={plates.desk} color="#7a4e2c" roughness={0.5} />
        </mesh>
        <mesh position={[0.78, 0.37, 0.3]} castShadow>
          <boxGeometry args={[0.08, 0.74, 0.08]} />
          <meshStandardMaterial map={plates.desk} color="#7a4e2c" roughness={0.5} />
        </mesh>
        <mesh position={[-0.78, 0.37, -0.3]} castShadow>
          <boxGeometry args={[0.08, 0.74, 0.08]} />
          <meshStandardMaterial map={plates.desk} color="#7a4e2c" roughness={0.5} />
        </mesh>
        <mesh position={[0.78, 0.37, -0.3]} castShadow>
          <boxGeometry args={[0.08, 0.74, 0.08]} />
          <meshStandardMaterial map={plates.desk} color="#7a4e2c" roughness={0.5} />
        </mesh>
        <Notebook plates={plates} text={text} caret={caret} focused={focused} onFocus={onFocus} />
        {/* Pen */}
        <mesh position={[0.32, 0.79, 0.08]} rotation={[0, 0.6, 0.02]} castShadow>
          <cylinderGeometry args={[0.008, 0.008, 0.16, 8]} />
          <meshStandardMaterial color="#1a1a1a" metalness={0.4} roughness={0.35} />
        </mesh>
        <mesh position={[0.38, 0.79, 0.05]} rotation={[0, 0.6, 0.02]}>
          <cylinderGeometry args={[0.007, 0.007, 0.03, 8]} />
          <meshStandardMaterial color="#c9a24a" metalness={0.6} roughness={0.3} />
        </mesh>
        {/* Lamp */}
        <group position={[0.72, 0.77, -0.08]}>
          <mesh position={[0, 0.07, 0]} castShadow>
            <sphereGeometry args={[0.08, 16, 12]} />
            <meshStandardMaterial color="#5c3d2e" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.22, 0]}>
            <cylinderGeometry args={[0.012, 0.012, 0.22, 8]} />
            <meshStandardMaterial color="#4a3226" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.4, 0]} castShadow>
            <coneGeometry args={[0.16, 0.22, 20, 1, true]} />
            <meshStandardMaterial color="#e8d4b0" roughness={0.65} side={THREE.DoubleSide} emissive="#f0d7a4" emissiveIntensity={0.18} />
          </mesh>
        </group>
      </group>

      {/* Chair */}
      <group position={[-0.05, 0, 0.85]} rotation={[0, 0.18, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.48, 0.06, 0.44]} />
          <meshStandardMaterial map={plates.desk} color="#7a4e2c" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.58, -0.18]} castShadow>
          <boxGeometry args={[0.48, 0.4, 0.06]} />
          <meshStandardMaterial map={plates.desk} color="#7a4e2c" roughness={0.55} />
        </mesh>
        {[
          [-0.2, 0.14, 0.18],
          [0.2, 0.14, 0.18],
          [-0.2, 0.14, -0.18],
          [0.2, 0.14, -0.18],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} castShadow>
            <boxGeometry args={[0.045, 0.28, 0.045]} />
            <meshStandardMaterial color="#6a4326" roughness={0.55} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

export function LetterDesk({ motion }: { motion: boolean }) {
  const [text, setText] = useState("")
  const [caret, setCaret] = useState(0)
  const [focused, setFocused] = useState(false)
  const areaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (focused) areaRef.current?.focus()
  }, [focused])

  return (
    <div className="bh-desk">
      <Canvas
        camera={{ fov: 34, position: [-0.05, 1.22, 1.55], near: 0.08, far: 40 }}
        dpr={[1, 1.5]}
        shadows
        gl={{
          antialias: true,
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.02,
          alpha: false,
        }}
        onCreated={({ camera }) => {
          camera.position.set(-0.05, 1.22, 1.55)
          camera.lookAt(0.5, 0.78, 0.05)
        }}
        onPointerMissed={() => setFocused(false)}
      >
        <color attach="background" args={["#d7c7a8"]} />
        <DeskScene
          motion={motion}
          text={text}
          caret={caret}
          focused={focused}
          onFocus={() => setFocused(true)}
        />
      </Canvas>
      <label className="bh-desk-field">
        <span className="sr-only">A letter to the house</span>
        <textarea
          ref={areaRef}
          value={text}
          onChange={(e) => {
            setText(e.target.value.slice(0, 1200))
            setCaret(e.target.selectionStart)
          }}
          onSelect={(e) => setCaret((e.target as HTMLTextAreaElement).selectionStart)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          spellCheck={false}
          maxLength={1200}
          aria-label="A letter to the house. The letter stays on the desk."
        />
      </label>
    </div>
  )
}

function DeskScene({
  motion,
  text,
  caret,
  focused,
  onFocus,
}: {
  motion: boolean
  text: string
  caret: number
  focused: boolean
  onFocus: () => void
}) {
  const plates = useBraePlates()
  return (
    <DeskRoom
      plates={plates}
      text={text}
      caret={caret}
      focused={focused}
      onFocus={onFocus}
      motion={motion}
    />
  )
}
