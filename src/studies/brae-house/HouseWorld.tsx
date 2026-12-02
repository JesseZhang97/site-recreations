import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, type MutableRefObject, type ReactNode } from "react"
import * as THREE from "three"
import { useBraePlates, type BraePlates } from "./braeTextures"

export type HouseStart = "path" | "rooms"

const EYE = 1.58
const FOV = 42
const WALK = 3.15
const LOOK = 0.0038

/** +X east, −X west, +Z south (the approach), −Z north. House pad at y ≈ 0. */
export const START = {
  path: { x: -0.15, z: 17.6, yaw: 0.1, pitch: -0.05 },
  rooms: { x: 3.15, z: -0.15, yaw: -1.05, pitch: -0.06 },
}

type Walk = { x: number; z: number; yaw: number; pitch: number }

type BoxHit = { x: number; z: number; sx: number; sz: number; y0?: number; y1?: number }

const WALLS: BoxHit[] = [
  { x: 2.6, z: -2.7, sx: 7.6, sz: 7.8 },
  { x: -4.6, z: 2.15, sx: 10.2, sz: 4.5 },
  { x: 10.1, z: -2.2, sx: 7.4, sz: 6.2 },
]

const OPENS: BoxHit[] = [
  { x: -5.1, z: 3.0, sx: 5.6, sz: 2.2 }, // porch
  { x: -5.0, z: 1.85, sx: 2.6, sz: 1.4 }, // porch to kitchen
  { x: -0.1, z: 1.05, sx: 2.8, sz: 1.5 }, // kitchen to living
  { x: -1.15, z: 0.05, sx: 1.7, sz: 1.7 }, // west door to terrace
]

const INTERIOR = { x0: -0.95, x1: 6.25, z0: -6.15, z1: 0.9 }
const KITCHEN = { x0: -8.2, x1: 0.35, z0: 1.05, z1: 2.55 }
const PORCH = { x0: -7.7, x1: -2.3, z0: 2.15, z1: 3.35 }
const TERRACE = { x0: -8.6, x1: -1.2, z0: -6.5, z1: 1.0 }

const FURNITURE: BoxHit[] = [
  { x: 1.2, z: -0.15, sx: 2.3, sz: 1.05 },
  { x: 4.55, z: 0.05, sx: 1.15, sz: 2.35 },
  { x: 2.7, z: -0.15, sx: 1.35, sz: 1.15 },
  { x: 4.2, z: -2.7, sx: 0.95, sz: 0.95 },
  { x: 0.7, z: -4.5, sx: 0.7, sz: 0.7 },
  { x: -3.6, z: 1.7, sx: 2.6, sz: 0.85 },
]

function inside(b: BoxHit, x: number, z: number, pad = 0) {
  return Math.abs(x - b.x) <= b.sx * 0.5 + pad && Math.abs(z - b.z) <= b.sz * 0.5 + pad
}

function inRect(
  r: { x0: number; x1: number; z0: number; z1: number },
  x: number,
  z: number,
  pad = 0,
) {
  return x >= r.x0 - pad && x <= r.x1 + pad && z >= r.z0 - pad && z <= r.z1 + pad
}

function onPad(x: number, z: number) {
  return x > -11 && x < 16 && z > -10 && z < 4.2
}

export function groundY(x: number, z: number) {
  if (inRect(INTERIOR, x, z, 0.2) || inRect(KITCHEN, x, z, 0.2) || inRect(PORCH, x, z, 0.15)) return 0.02
  if (inRect(TERRACE, x, z, 0.3)) return 0.0
  if (onPad(x, z)) return 0.0
  const slope = Math.max(0, z - 2.4) * -0.055 + Math.max(0, -z - 7) * -0.04
  const side = Math.max(0, Math.abs(x) - 9) * -0.03
  return slope + side
}

function blocked(x: number, z: number) {
  for (const open of OPENS) if (inside(open, x, z, 0.05)) return false
  if (inRect(INTERIOR, x, z, -0.08) || inRect(KITCHEN, x, z, -0.08) || inRect(PORCH, x, z, -0.05)) {
    for (const item of FURNITURE) if (inside(item, x, z, 0.18)) return true
    return false
  }
  if (inRect(TERRACE, x, z, 0.1)) return false
  for (const wall of WALLS) if (inside(wall, x, z, 0.22)) return true
  return false
}

function canStand(x: number, z: number) {
  if (z > 18.5 || z < -11 || x < -14 || x > 18) return false
  if (blocked(x, z)) return false
  return true
}

function tryWalk(walk: Walk, dx: number, dz: number) {
  const nx = walk.x + dx
  const nz = walk.z + dz
  if (canStand(nx, nz)) {
    walk.x = nx
    walk.z = nz
    return
  }
  if (canStand(nx, walk.z)) {
    walk.x = nx
    return
  }
  if (canStand(walk.x, nz)) walk.z = nz
}

function box(w: number, h: number, d: number, x: number, y: number, z: number) {
  return { args: [w, h, d] as [number, number, number], position: [x, y, z] as [number, number, number] }
}

function Stone({
  map,
  args,
  position,
  rotation,
  receive = true,
  cast = true,
  color = "#d9c6a6",
}: {
  map?: THREE.Texture
  args: [number, number, number]
  position: [number, number, number]
  rotation?: [number, number, number]
  receive?: boolean
  cast?: boolean
  color?: string
}) {
  return (
    <mesh position={position} rotation={rotation} castShadow={cast} receiveShadow={receive}>
      <boxGeometry args={args} />
      <meshStandardMaterial map={map} color={map ? "#ffffff" : color} roughness={0.86} metalness={0.02} />
    </mesh>
  )
}

function WindowGrid({
  width,
  height,
  cols,
  rows,
  position,
  rotation = [0, 0, 0],
  exterior = true,
}: {
  width: number
  height: number
  cols: number
  rows: number
  position: [number, number, number]
  rotation?: [number, number, number]
  exterior?: boolean
}) {
  const frame = exterior ? "#3f332c" : "#6b4e38"
  const bar = 0.07
  const paneW = (width - bar * (cols + 1)) / cols
  const paneH = (height - bar * (rows + 1)) / rows
  const panes: ReactNode[] = []
  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const x = -width / 2 + bar + paneW / 2 + c * (paneW + bar)
      const y = -height / 2 + bar + paneH / 2 + r * (paneH + bar)
      panes.push(
        <mesh key={`${c}-${r}`} position={[x, y, 0]} renderOrder={1}>
          <planeGeometry args={[paneW * 0.98, paneH * 0.98]} />
          <meshStandardMaterial
            color="#c5d6e2"
            roughness={0.06}
            metalness={0.18}
            transparent
            opacity={0.07}
            depthWrite={false}
          />
        </mesh>,
      )
    }
  }
  return (
    <group position={position} rotation={rotation}>
      {/* Outer frame only — never a solid back, so the view stays open. */}
      <mesh position={[0, height / 2 + bar / 2, 0]} castShadow>
        <boxGeometry args={[width + bar * 2, bar, 0.14]} />
        <meshStandardMaterial color={frame} roughness={0.48} metalness={0.16} />
      </mesh>
      <mesh position={[0, -height / 2 - bar / 2, 0]} castShadow>
        <boxGeometry args={[width + bar * 2, bar, 0.14]} />
        <meshStandardMaterial color={frame} roughness={0.48} metalness={0.16} />
      </mesh>
      <mesh position={[-(width / 2 + bar / 2), 0, 0]} castShadow>
        <boxGeometry args={[bar, height, 0.14]} />
        <meshStandardMaterial color={frame} roughness={0.48} metalness={0.16} />
      </mesh>
      <mesh position={[width / 2 + bar / 2, 0, 0]} castShadow>
        <boxGeometry args={[bar, height, 0.14]} />
        <meshStandardMaterial color={frame} roughness={0.48} metalness={0.16} />
      </mesh>
      {Array.from({ length: cols - 1 }, (_, i) => {
        const px = -width / 2 + bar + (i + 1) * (paneW + bar) - bar / 2
        return (
          <mesh key={`v${i}`} position={[px, 0, 0]} castShadow>
            <boxGeometry args={[bar, height, 0.14]} />
            <meshStandardMaterial color={frame} roughness={0.48} metalness={0.16} />
          </mesh>
        )
      })}
      {Array.from({ length: rows - 1 }, (_, i) => {
        const py = -height / 2 + bar + (i + 1) * (paneH + bar) - bar / 2
        return (
          <mesh key={`h${i}`} position={[0, py, 0]} castShadow>
            <boxGeometry args={[width, bar, 0.14]} />
            <meshStandardMaterial color={frame} roughness={0.48} metalness={0.16} />
          </mesh>
        )
      })}
      {panes}
    </group>
  )
}

function FigTree({ plates, position }: { plates: BraePlates; position: [number, number, number] }) {
  const clusters = useMemo(() => {
    const list: { p: [number, number, number]; s: number; r: number }[] = []
    const rand = (s: number) => {
      const x = Math.sin(s * 127.1) * 43758.5
      return x - Math.floor(x)
    }
    for (let i = 0; i < 18; i++) {
      const a = rand(i + 2) * Math.PI * 2
      const h = 3.4 + rand(i + 9) * 3.6
      const r = 0.6 + rand(i + 4) * 2.8
      list.push({
        p: [Math.cos(a) * r * 0.7, h, Math.sin(a) * r * 0.55],
        s: 1.6 + rand(i + 11) * 1.7,
        r: rand(i + 13) * Math.PI,
      })
    }
    return list
  }, [])

  return (
    <group position={position}>
      <mesh position={[0, 1.3, 0]} castShadow>
        <cylinderGeometry args={[0.42, 0.72, 2.6, 10]} />
        <meshStandardMaterial map={plates.bark} roughness={0.95} color="#8a6a4a" />
      </mesh>
      <mesh position={[0.15, 3.1, -0.1]} rotation={[0.1, 0.2, 0.35]} castShadow>
        <cylinderGeometry args={[0.16, 0.32, 2.2, 8]} />
        <meshStandardMaterial map={plates.bark} roughness={0.95} color="#8a6a4a" />
      </mesh>
      <mesh position={[-0.35, 3.4, 0.2]} rotation={[0.15, -0.4, -0.55]} castShadow>
        <cylinderGeometry args={[0.12, 0.26, 2.4, 8]} />
        <meshStandardMaterial map={plates.bark} roughness={0.95} color="#8a6a4a" />
      </mesh>
      <mesh position={[0.55, 2.6, 0.4]} rotation={[0.5, 0.6, 0.8]} castShadow>
        <cylinderGeometry args={[0.1, 0.22, 1.8, 8]} />
        <meshStandardMaterial map={plates.bark} roughness={0.95} color="#8a6a4a" />
      </mesh>
      {clusters.map((c, i) => (
        <mesh key={i} position={c.p} rotation={[0.2, c.r, 0.1]} castShadow>
          <sphereGeometry args={[c.s * 0.82, 10, 8]} />
          <meshStandardMaterial color={i % 2 ? "#5f6e3a" : "#6d7c44"} roughness={0.92} />
        </mesh>
      ))}
    </group>
  )
}

function Cypress({ plates, position, scale = 1 }: { plates: BraePlates; position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.5, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.12, 1, 6]} />
        <meshStandardMaterial map={plates.bark} roughness={0.95} color="#6a5238" />
      </mesh>
      <mesh position={[0, 3.1, 0]} castShadow>
        <coneGeometry args={[0.72, 5.4, 8]} />
        <meshStandardMaterial map={plates.cypress} color="#6a7a42" roughness={0.88} />
      </mesh>
    </group>
  )
}

function Shrub({
  plates,
  position,
  scale = 1,
}: {
  plates: BraePlates
  position: [number, number, number]
  scale?: number
}) {
  return (
    <mesh position={position} scale={[scale * 1.15, scale * 0.48, scale * 1.05]} castShadow receiveShadow>
      <sphereGeometry args={[0.55, 8, 6]} />
      <meshStandardMaterial map={plates.shrubs} color="#8a9558" roughness={0.95} />
    </mesh>
  )
}

function SouthFront({ plates }: { plates: BraePlates }) {
  const stone = plates.facade
  const inner = plates.stone
  // South wall of center: piers around a 3.2 x 4.4 window
  return (
    <group>
      {/* South wall: kitchen opening on the west end, window grid in the center */}
      <Stone map={stone} {...box(0.55, 5.7, 0.42, -1.05, 2.85, 1.15)} />
      <Stone map={stone} {...box(0.7, 5.7, 0.42, 1.4, 2.85, 1.15)} />
      <Stone map={stone} {...box(1.9, 5.7, 0.42, 5.55, 2.85, 1.15)} />
      <Stone map={stone} {...box(7.6, 0.85, 0.42, 2.6, 0.42, 1.15)} />
      <Stone map={stone} {...box(7.6, 0.7, 0.42, 2.6, 5.5, 1.15)} />
      <Stone map={stone} {...box(2.2, 2.4, 0.42, 0.15, 4.5, 1.15)} />
      <WindowGrid width={3.6} height={4.15} cols={2} rows={3} position={[3.2, 2.85, 1.34]} exterior />
      {/* West wall: door on the south (left when looking west), tall windows to the north. */}
      <Stone map={stone} {...box(0.42, 5.7, 0.7, -1.1, 2.85, 0.95)} />
      <Stone map={stone} {...box(0.42, 5.7, 0.7, -1.1, 2.85, -1.15)} />
      <Stone map={stone} {...box(0.42, 5.7, 0.9, -1.1, 2.85, -6.05)} />
      <Stone map={stone} {...box(0.42, 1.0, 7.6, -1.1, 0.5, -2.55)} />
      <Stone map={stone} {...box(0.42, 0.7, 7.6, -1.1, 5.5, -2.55)} />
      <WindowGrid
        width={4.4}
        height={4.3}
        cols={4}
        rows={2}
        position={[-1.3, 2.85, -3.55]}
        rotation={[0, Math.PI / 2, 0]}
        exterior={false}
      />
      {/* Door lintel and jambs — opening around z = 0 */}
      <Stone map={stone} {...box(0.42, 2.4, 1.7, -1.1, 4.5, -0.05)} />
      <Stone map={inner} {...box(0.16, 2.3, 0.12, -1.22, 1.18, 0.62)} color="#6b4e38" />
      <Stone map={inner} {...box(0.16, 2.3, 0.12, -1.22, 1.18, -0.7)} color="#6b4e38" />
      <Stone map={inner} {...box(0.16, 0.12, 1.44, -1.22, 2.34, -0.04)} color="#6b4e38" />
      {/* East wall solid */}
      <Stone map={stone} {...box(0.42, 5.7, 7.6, 6.3, 2.85, -2.55)} />
      {/* North wall with a shallow fireplace recess */}
      <Stone map={stone} {...box(7.6, 5.7, 0.42, 2.6, 2.85, -6.35)} />
      <Stone map={inner} {...box(1.15, 1.15, 0.28, 5.35, 0.85, -6.12)} color="#c9b49a" />
      <mesh position={[5.35, 0.7, -6.0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[0.7, 0.35]} />
        <meshStandardMaterial color="#1a1512" roughness={0.7} />
      </mesh>
      <Stone map={stone} {...box(7.8, 0.32, 7.8, 2.6, 5.76, -2.55)} />
    </group>
  )
}

function Wings({ plates }: { plates: BraePlates }) {
  const stone = plates.facade
  return (
    <group>
      {/* Kitchen / porch wing, south of the living room and extending west */}
      <Stone map={stone} {...box(0.4, 3.35, 4.4, -9.3, 1.67, 2.0)} />
      <Stone map={stone} {...box(8.4, 3.35, 0.4, -5.2, 1.67, -0.15)} />
      <Stone map={stone} {...box(1.5, 3.35, 0.4, -8.6, 1.67, 4.05)} />
      <Stone map={stone} {...box(1.4, 3.35, 0.4, -2.15, 1.67, 4.05)} />
      <Stone map={stone} {...box(0.42, 2.55, 0.42, -7.5, 1.27, 3.85)} />
      <Stone map={stone} {...box(0.42, 2.55, 0.42, -3.2, 1.27, 3.85)} />
      <Stone map={stone} {...box(0.42, 2.55, 0.42, -7.5, 1.27, 2.15)} />
      <Stone map={stone} {...box(0.42, 2.55, 0.42, -3.2, 1.27, 2.15)} />
      <Stone map={stone} {...box(8.6, 0.28, 4.6, -5.15, 3.32, 2.0)} />
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} position={[-3.7 + i * 0.28, 3.18, 2.85]} castShadow>
          <boxGeometry args={[0.08, 0.07, 2.4]} />
          <meshStandardMaterial color="#5c4636" roughness={0.7} />
        </mesh>
      ))}
      <Stone map={plates.wood} {...box(1.6, 0.42, 0.42, -6.4, 0.32, 2.7)} color="#7a5a3a" />
      <Stone map={plates.wood} {...box(0.42, 0.42, 1.5, -4.1, 0.32, 2.85)} color="#7a5a3a" />
      {/* Kitchen / porch doorway in the inner wall */}
      <Stone map={stone} {...box(2.8, 3.35, 0.32, -7.7, 1.67, 1.85)} />
      <Stone map={stone} {...box(1.6, 3.35, 0.32, -2.5, 1.67, 1.85)} />
      <Stone map={stone} {...box(8.4, 0.7, 0.32, -5.15, 2.95, 1.85)} />
      {/* Opening from kitchen north into the living room — lintel in the living south wall west end */}
      <Stone map={stone} {...box(1.6, 2.2, 0.42, -0.2, 4.55, 1.15)} />
      {/* East wing */}
      <Stone map={stone} {...box(0.95, 3.2, 0.4, 6.95, 1.6, 0.95)} />
      <Stone map={stone} {...box(0.95, 3.2, 0.4, 13.15, 1.6, 0.95)} />
      <Stone map={stone} {...box(7.5, 0.85, 0.4, 10.05, 0.42, 0.95)} />
      <Stone map={stone} {...box(7.5, 0.7, 0.4, 10.05, 2.85, 0.95)} />
      <Stone map={stone} {...box(0.4, 3.2, 6.2, 13.7, 1.6, -2.05)} />
      <Stone map={stone} {...box(7.5, 3.2, 0.4, 10.05, 1.6, -5.15)} />
      <Stone map={stone} {...box(7.6, 0.28, 6.3, 10.05, 3.26, -2.05)} />
      <WindowGrid width={5.6} height={1.55} cols={5} rows={1} position={[10.1, 1.45, 1.16]} exterior />
    </group>
  )
}

function InteriorFit({ plates }: { plates: BraePlates }) {
  return (
    <group>
      {/* Floors */}
      <mesh position={[2.6, 0.025, -2.55]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[7.2, 7.2]} />
        <meshStandardMaterial map={plates.floor} color="#e8d7bd" roughness={0.72} />
      </mesh>
      <mesh position={[-4.0, 0.025, 1.75]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.4, 3.0]} />
        <meshStandardMaterial map={plates.floor} color="#e8d7bd" roughness={0.72} />
      </mesh>
      <mesh position={[-5.1, 0.025, 2.85]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[5.4, 1.8]} />
        <meshStandardMaterial map={plates.floor} color="#e6d3b3" roughness={0.78} />
      </mesh>
      <mesh position={[-4.0, 2.62, 1.75]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.4, 3.0]} />
        <meshStandardMaterial color="#efe4d0" roughness={0.85} />
      </mesh>
      <mesh position={[-6.6, 1.15, 1.15]} receiveShadow castShadow>
        <boxGeometry args={[3.0, 2.2, 0.45]} />
        <meshStandardMaterial map={plates.kitchen} roughness={0.7} />
      </mesh>
      <mesh position={[-3.6, 0.52, 1.7]} castShadow receiveShadow>
        <boxGeometry args={[2.5, 1.0, 0.85]} />
        <meshStandardMaterial color="#ddd0ba" roughness={0.6} />
      </mesh>
      {[-4.25, -3.6, -2.95].map((x) => (
        <group key={x}>
          <mesh position={[x, 0.45, 2.2]} castShadow>
            <cylinderGeometry args={[0.08, 0.09, 0.7, 10]} />
            <meshStandardMaterial color="#5b4634" roughness={0.55} />
          </mesh>
          <mesh position={[x, 0.82, 2.2]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.04, 16]} />
            <meshStandardMaterial color="#c4b49a" roughness={0.5} />
          </mesh>
        </group>
      ))}
      <mesh position={[-3.6, 2.15, 1.7]}>
        <cylinderGeometry args={[0.01, 0.01, 0.7, 6]} />
        <meshStandardMaterial color="#8a7a68" />
      </mesh>
      <mesh position={[-3.6, 1.72, 1.7]}>
        <cylinderGeometry args={[0.22, 0.16, 0.16, 20]} />
        <meshStandardMaterial color="#d8c7a8" roughness={0.45} />
      </mesh>
      {/* Sofas */}
      <group position={[1.35, 0, -0.35]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.25, 0.36, 0.95]} />
          <meshStandardMaterial map={plates.sofa} color="#e6d9c6" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.52, -0.36]} castShadow>
          <boxGeometry args={[2.25, 0.5, 0.28]} />
          <meshStandardMaterial map={plates.sofa} color="#e6d9c6" roughness={0.82} />
        </mesh>
        <mesh position={[-1.02, 0.46, 0.08]} castShadow>
          <boxGeometry args={[0.22, 0.32, 0.8]} />
          <meshStandardMaterial map={plates.sofa} color="#e6d9c6" roughness={0.82} />
        </mesh>
      </group>
      <group position={[4.55, 0, 0.2]} rotation={[0, -Math.PI / 2 + 0.08, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 0.36, 0.95]} />
          <meshStandardMaterial map={plates.sofa} color="#ece2d2" roughness={0.82} />
        </mesh>
        <mesh position={[0, 0.52, -0.36]} castShadow>
          <boxGeometry args={[2.3, 0.5, 0.28]} />
          <meshStandardMaterial map={plates.sofa} color="#ece2d2" roughness={0.82} />
        </mesh>
      </group>
      {/* Coffee table */}
      <mesh position={[2.85, 0.28, -0.2]} castShadow receiveShadow>
        <boxGeometry args={[1.25, 0.08, 0.9]} />
        <meshStandardMaterial map={plates.wood} color="#b08958" roughness={0.45} />
      </mesh>
      <mesh position={[2.85, 0.12, -0.2]}>
        <boxGeometry args={[1.05, 0.24, 0.7]} />
        <meshStandardMaterial map={plates.wood} color="#a07a4c" roughness={0.5} />
      </mesh>
      {/* Lounge chair */}
      <group position={[4.35, 0, -2.55]} rotation={[0, 0.5, 0]}>
        <mesh position={[0, 0.28, 0]} castShadow>
          <boxGeometry args={[0.78, 0.16, 0.78]} />
          <meshStandardMaterial map={plates.sofa} color="#e8dcc8" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.52, -0.3]} castShadow>
          <boxGeometry args={[0.78, 0.42, 0.14]} />
          <meshStandardMaterial map={plates.sofa} color="#e8dcc8" roughness={0.8} />
        </mesh>
        <mesh position={[-0.28, 0.18, 0.28]}>
          <boxGeometry args={[0.06, 0.36, 0.06]} />
          <meshStandardMaterial color="#6a4e34" roughness={0.55} />
        </mesh>
        <mesh position={[0.28, 0.18, 0.28]}>
          <boxGeometry args={[0.06, 0.36, 0.06]} />
          <meshStandardMaterial color="#6a4e34" roughness={0.55} />
        </mesh>
      </group>
      {/* Olive in a pot */}
      <mesh position={[0.95, 0.28, -4.35]} castShadow>
        <cylinderGeometry args={[0.28, 0.24, 0.55, 12]} />
        <meshStandardMaterial color="#cfc0a4" roughness={0.7} />
      </mesh>
      <mesh position={[0.95, 1.15, -4.35]} castShadow>
        <sphereGeometry args={[0.55, 10, 8]} />
        <meshStandardMaterial color="#6f8044" roughness={0.9} />
      </mesh>
      <mesh position={[0.95, 1.55, -4.2]} castShadow>
        <sphereGeometry args={[0.4, 10, 8]} />
        <meshStandardMaterial color="#62753c" roughness={0.9} />
      </mesh>
    </group>
  )
}

function Terrain({ plates }: { plates: BraePlates }) {
  const ground = useMemo(() => {
    const geo = new THREE.PlaneGeometry(64, 56, 48, 42)
    geo.rotateX(-Math.PI / 2)
    const pos = geo.attributes.position
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      pos.setY(i, groundY(x, z) - (onPad(x, z) || inRect(TERRACE, x, z, 0.6) ? 0.06 : 0.02))
    }
    geo.computeVertexNormals()
    return geo
  }, [])
  const pathParts = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.9, 0, 17.2),
      new THREE.Vector3(0.45, 0, 14.0),
      new THREE.Vector3(-0.15, 0, 10.4),
      new THREE.Vector3(-1.2, 0, 7.2),
      new THREE.Vector3(-2.6, 0, 4.8),
      new THREE.Vector3(-4.0, 0, 3.35),
      new THREE.Vector3(-5.05, 0, 2.4),
    ])
    const segs = 36
    const parts: { pos: [number, number, number]; rot: number; len: number }[] = []
    const a = new THREE.Vector3()
    const b = new THREE.Vector3()
    for (let i = 0; i < segs; i++) {
      curve.getPointAt(i / segs, a)
      curve.getPointAt((i + 1) / segs, b)
      const dx = b.x - a.x
      const dz = b.z - a.z
      const len = Math.hypot(dx, dz) + 0.08
      const mx = (a.x + b.x) / 2
      const mz = (a.z + b.z) / 2
      parts.push({ pos: [mx, groundY(mx, mz) + 0.07, mz], rot: Math.atan2(dx, dz), len })
    }
    return parts
  }, [])

  return (
    <group>
      <mesh geometry={ground} receiveShadow>
        <meshStandardMaterial color="#b7a77c" roughness={0.96} />
      </mesh>
      {pathParts.map((seg, i) => (
        <group key={i} position={seg.pos} rotation={[0, seg.rot, 0]}>
          <mesh receiveShadow position={[0, 0, 0]}>
            <boxGeometry args={[2.35, 0.1, seg.len]} />
            <meshStandardMaterial map={plates.pathStone} color="#edd8b4" roughness={0.86} />
          </mesh>
          <mesh receiveShadow position={[-1.22, 0.04, 0]}>
            <boxGeometry args={[0.16, 0.14, seg.len]} />
            <meshStandardMaterial color="#c4b089" roughness={0.9} />
          </mesh>
          <mesh receiveShadow position={[1.22, 0.04, 0]}>
            <boxGeometry args={[0.16, 0.14, seg.len]} />
            <meshStandardMaterial color="#c4b089" roughness={0.9} />
          </mesh>
        </group>
      ))}
      <mesh position={[-4.6, 0.02, -2.6]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[8.5, 8.5]} />
        <meshStandardMaterial map={plates.floor} color="#e4d3b4" roughness={0.78} />
      </mesh>
    </group>
  )
}

function Hills({ plates }: { plates: BraePlates }) {
  return (
    <group>
      <mesh position={[-22, 5.2, -4]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[48, 16]} />
        <meshBasicMaterial map={plates.hillsLetter} />
      </mesh>
      <mesh position={[-6, 5.6, -24]} rotation={[0, 0.12, 0]}>
        <planeGeometry args={[56, 16]} />
        <meshBasicMaterial map={plates.hillsLetter} />
      </mesh>
      <mesh position={[20, 5.4, -18]} rotation={[0, -0.55, 0]}>
        <planeGeometry args={[40, 16]} />
        <meshBasicMaterial map={plates.hillsLetter} />
      </mesh>
    </group>
  )
}

function Lights() {
  return (
    <>
      <hemisphereLight args={["#dceaf6", "#b39a74", 0.95]} />
      <ambientLight intensity={0.48} color="#f3ead8" />
      <pointLight position={[2.2, 3.4, -2.2]} intensity={0.85} color="#f2e6cc" distance={14} />
      {/* West evening sun, plus a south fill so the approach stays readable */}
      <directionalLight
        position={[-18, 18, 10]}
        intensity={1.85}
        color="#f3d9a8"
        castShadow
        shadow-mapSize-width={1536}
        shadow-mapSize-height={1536}
        shadow-camera-near={2}
        shadow-camera-far={60}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.00035}
        shadow-normalBias={0.035}
      />
      <directionalLight position={[6, 12, 18]} intensity={0.7} color="#e7eef5" />
    </>
  )
}

function WalkRig({
  start,
  motion,
  walkRef,
}: {
  start: HouseStart
  motion: boolean
  walkRef: MutableRefObject<Walk>
}) {
  const { camera, gl } = useThree()
  const keys = useRef(new Set<string>())
  const dragging = useRef(false)
  const last = useRef([0, 0])
  const look = useRef(walkRef.current.yaw)

  useEffect(() => {
    const s = START[start]
    walkRef.current = { x: s.x, z: s.z, yaw: s.yaw, pitch: s.pitch }
    look.current = s.yaw
    const cam = camera as THREE.PerspectiveCamera
    cam.fov = FOV
    cam.updateProjectionMatrix()
  }, [camera, start, walkRef])

  useEffect(() => {
    const el = gl.domElement
    const down = (e: PointerEvent) => {
      dragging.current = true
      last.current = [e.clientX, e.clientY]
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!dragging.current) return
      const dx = e.clientX - last.current[0]
      const dy = e.clientY - last.current[1]
      last.current = [e.clientX, e.clientY]
      walkRef.current.yaw -= dx * LOOK
      walkRef.current.pitch = THREE.MathUtils.clamp(walkRef.current.pitch - dy * LOOK, -0.55, 0.42)
    }
    const up = (e: PointerEvent) => {
      dragging.current = false
      if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId)
    }
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return
      if (["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.code)) {
        keys.current.add(e.code)
        e.preventDefault()
      }
    }
    const keyUp = (e: KeyboardEvent) => keys.current.delete(e.code)
    const wheel = (e: WheelEvent) => {
      const w = walkRef.current
      const atStart = start === "path" && w.z > 17.2 && e.deltaY < 0
      const atFacts =
        (start === "path" && w.z < 3.6 && Math.abs(w.x + 5) < 3.5 && e.deltaY > 0) ||
        (start === "rooms" && inRect(KITCHEN, w.x, w.z, 0.2) && e.deltaY > 0)
      if (atStart || atFacts) return
      e.preventDefault()
      e.stopPropagation()
      if (typeof e.stopImmediatePropagation === "function") e.stopImmediatePropagation()
      const yaw = w.yaw
      const step = Math.min(1.05, Math.abs(e.deltaY) * 0.003) * (e.deltaY > 0 ? 1 : -1)
      tryWalk(w, Math.sin(yaw) * step, -Math.cos(yaw) * step)
    }
    el.addEventListener("pointerdown", down)
    window.addEventListener("pointermove", move)
    window.addEventListener("pointerup", up)
    window.addEventListener("keydown", key)
    window.addEventListener("keyup", keyUp)
    el.addEventListener("wheel", wheel, { passive: false })
    // Capture on the element so Lenis does not steal the walk.
    el.addEventListener("wheel", wheel, { passive: false, capture: true })
    el.addEventListener("contextmenu", (e) => e.preventDefault())
    return () => {
      el.removeEventListener("pointerdown", down)
      window.removeEventListener("pointermove", move)
      window.removeEventListener("pointerup", up)
      window.removeEventListener("keydown", key)
      window.removeEventListener("keyup", keyUp)
      el.removeEventListener("wheel", wheel)
      el.removeEventListener("wheel", wheel, { capture: true } as EventListenerOptions)
    }
  }, [gl, start, walkRef])

  useFrame((_, dt) => {
    const w = walkRef.current
    const k = keys.current
    let fwd = 0
    let str = 0
    if (k.has("KeyW") || k.has("ArrowUp")) fwd += 1
    if (k.has("KeyS") || k.has("ArrowDown")) fwd -= 1
    if (k.has("KeyA") || k.has("ArrowLeft")) str -= 1
    if (k.has("KeyD") || k.has("ArrowRight")) str += 1
    if (fwd || str) {
      const len = Math.hypot(fwd, str) || 1
      const speed = WALK * (dt * 60) * (1 / 60) * 3.2
      const yaw = w.yaw
      tryWalk(
        w,
        ((Math.sin(yaw) * fwd + Math.cos(yaw) * str) * speed) / len,
        ((-Math.cos(yaw) * fwd + Math.sin(yaw) * str) * speed) / len,
      )
    }
    const y = groundY(w.x, w.z) + EYE
    const smooth = motion ? 0.18 : 1
    camera.position.x = THREE.MathUtils.damp(camera.position.x, w.x, 8, motion ? dt : 1)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, y, 10, motion ? dt : 1)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, w.z, 8, motion ? dt : 1)
    if (!motion) camera.position.set(w.x, y, w.z)
    look.current = motion ? THREE.MathUtils.damp(look.current, w.yaw, 12, dt) : w.yaw
    const target = new THREE.Vector3(
      camera.position.x + Math.sin(look.current) * Math.cos(w.pitch),
      camera.position.y + Math.sin(w.pitch),
      camera.position.z - Math.cos(look.current) * Math.cos(w.pitch),
    )
    camera.lookAt(target)
    void smooth
  })

  return null
}

function Planting({ plates }: { plates: BraePlates }) {
  const shrubs = useMemo(() => {
    const pts: [number, number, number, number][] = []
    const add = (x: number, z: number, s: number) => pts.push([x, groundY(x, z) + 0.18 * s, z, s])
    for (let i = 0; i < 7; i++) add(1.7 + (i % 4) * 0.95, 7.4 + Math.floor(i / 4) * 1.3, 0.85)
    for (let i = 0; i < 5; i++) add(-2.2 - (i % 3) * 0.8, 6.8 + Math.floor(i / 3) * 1.2, 0.75)
    for (let i = 0; i < 4; i++) add(7.4 + i * 1.05, 3.4, 0.8)
    return pts
  }, [])
  return (
    <group>
      <FigTree plates={plates} position={[-4.4, groundY(-4.4, 12.2), 12.2]} />
      <Cypress plates={plates} position={[14.2, 0, 3.6]} scale={1.15} />
      <Cypress plates={plates} position={[15.6, 0, 5.1]} scale={0.92} />
      <Cypress plates={plates} position={[-11.2, 0, -8.4]} scale={0.85} />
      {shrubs.map((s, i) => (
        <Shrub key={i} plates={plates} position={[s[0], s[1], s[2]]} scale={s[3]} />
      ))}
    </group>
  )
}

function House({ plates }: { plates: BraePlates }) {
  return (
    <group>
      <Lights />
      <Hills plates={plates} />
      <Terrain plates={plates} />
      <SouthFront plates={plates} />
      <Wings plates={plates} />
      <InteriorFit plates={plates} />
      <Planting plates={plates} />
      {/* unused stub kept from an earlier massing pass is omitted */}
    </group>
  )
}

function Scene({ start, motion, walkRef }: { start: HouseStart; motion: boolean; walkRef: MutableRefObject<Walk> }) {
  const plates = useBraePlates()
  return (
    <>
      <color attach="background" args={["#7eafd8"]} />
      <fog attach="fog" args={["#9ec2dd", 42, 90]} />
      <House plates={plates} />
      <WalkRig start={start} motion={motion} walkRef={walkRef} />
    </>
  )
}

export function HouseWorld({
  start,
  motion,
  className,
}: {
  start: HouseStart
  motion: boolean
  className?: string
}) {
  const walkRef = useRef<Walk>({ ...START[start] })
  return (
    <Canvas
      className={className}
      camera={{ fov: FOV, position: [START[start].x, EYE, START[start].z], near: 0.12, far: 120 }}
      dpr={[1, 1.5]}
      shadows
      gl={{
        antialias: true,
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
        alpha: false,
      }}
      onCreated={({ camera }) => {
        const s = START[start]
        camera.position.set(s.x, EYE, s.z)
        camera.lookAt(s.x + Math.sin(s.yaw), EYE + Math.sin(s.pitch), s.z - Math.cos(s.yaw))
      }}
    >
      <Scene start={start} motion={motion} walkRef={walkRef} />
    </Canvas>
  )
}

