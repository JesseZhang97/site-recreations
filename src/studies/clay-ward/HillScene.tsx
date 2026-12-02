import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState, type MutableRefObject, type RefObject } from "react"
import * as THREE from "three"
import facadeDaySrc from "./assets/facade-day.jpg"
import facadeNightSrc from "./assets/facade-night.jpg"
import facadeThenSrc from "./assets/facade-then.jpg"
import stonePathSrc from "./assets/stone-path.jpg"
import kilnBrickSrc from "./assets/kiln-brick.jpg"
import { places } from "./places"

const WORLD_W = 32
const WORLD_D = 18
const BANDS = 8
const RISE = 1.02
const EYE = 1.72
const FOV_AERIAL = 34
const FOV_STREET = 60
const ZOOM_MIN = 0.7
const ZOOM_MAX = 2.6
const STREET_IN = 1.16
const STREET_FULL = 2.08

export type PanZoomRefs = {
  pos: MutableRefObject<{ x: number; y: number }>
  zoom: MutableRefObject<number>
}

export type PinRefMap = RefObject<Record<string, HTMLButtonElement | null>>

type Walk = { u: number; v: number; yaw: number; pitch: number }

type HouseSpec = {
  id: string
  u: number
  v: number
  w: number
  d: number
  h: number
  yaw: number
}

type Textures = {
  facadeDay: THREE.Texture
  facadeNight: THREE.Texture
  facadeThen: THREE.Texture
  plaster: THREE.Texture
  stone: THREE.Texture
  dirt: THREE.Texture
  brick: THREE.Texture
}

const HOUSES: HouseSpec[] = [
  { id: "kiln-room", u: 0.2, v: 0.42, w: 2.05, d: 1.95, h: 1.7, yaw: 0.18 },
  { id: "court", u: 0.52, v: 0.32, w: 2.55, d: 2.45, h: 2.15, yaw: 0.05 },
  { id: "fig-low", u: 0.67, v: 0.54, w: 2.35, d: 2.25, h: 2.0, yaw: -0.16 },
  { id: "fig-high", u: 0.72, v: 0.65, w: 2.1, d: 2.0, h: 1.85, yaw: -0.1 },
  { id: "upper-mid", u: 0.49, v: 0.78, w: 2.5, d: 2.15, h: 2.05, yaw: 0.1 },
  { id: "upper-right", u: 0.72, v: 0.84, w: 2.15, d: 2.05, h: 1.9, yaw: -0.2 },
  { id: "upper-far", u: 0.6, v: 0.9, w: 1.85, d: 1.75, h: 1.6, yaw: 0.06 },
]

const STAIR: [number, number][] = [
  [0.3, 0.1],
  [0.314, 0.17],
  [0.332, 0.25],
  [0.35, 0.33],
  [0.372, 0.41],
  [0.396, 0.49],
  [0.422, 0.57],
  [0.446, 0.65],
  [0.466, 0.73],
  [0.482, 0.8],
]

const APPROACH: Record<string, Walk> = {
  kiln: { u: 0.28, v: 0.3, yaw: 0.95, pitch: -0.04 },
  well: { u: 0.56, v: 0.09, yaw: -0.15, pitch: -0.08 },
  stair: { u: 0.36, v: 0.18, yaw: 0.2, pitch: -0.02 },
  fig: { u: 0.66, v: 0.44, yaw: -0.55, pitch: 0.02 },
}

const START_WALK: Walk = { u: 0.38, v: 0.1, yaw: 0.16, pitch: 0.02 }

function clamp01(value: number) {
  return THREE.MathUtils.clamp(value, 0, 1)
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp01((x - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function stairWidth(u: number, v: number) {
  let min = 1
  for (let i = 0; i < STAIR.length - 1; i += 1) {
    const [ax, ay] = STAIR[i]
    const [bx, by] = STAIR[i + 1]
    const dx = bx - ax
    const dy = by - ay
    const len2 = dx * dx + dy * dy || 1
    const t = THREE.MathUtils.clamp(((u - ax) * dx + (v - ay) * dy) / len2, 0, 1)
    const px = ax + dx * t
    const py = ay + dy * t
    const dist = Math.hypot(u - px, v - py)
    if (dist < min) min = dist
  }
  return min
}

function onStair(u: number, v: number) {
  return stairWidth(u, v) < 0.04
}

export function elevation(u: number, v: number) {
  const cu = clamp01(u)
  const cv = clamp01(v)
  const t = cv * BANDS
  const i = Math.floor(t)
  const f = t - i
  const ramp = onStair(cu, cv) ? 0.92 : 0.42
  const local = f < ramp ? f / ramp : 1
  const stepped = (i + local) * RISE
  const grade = cv * 1.35
  const detail = Math.sin(cu * 37.2) * 0.035 + Math.sin(cv * 25.4 + cu * 9.1) * 0.028
  return stepped * 0.92 + grade + detail + 0.08
}

function uvToWorld(u: number, v: number, target: THREE.Vector3, yOffset = 0) {
  target.set((u - 0.5) * WORLD_W, elevation(u, v) + yOffset, (0.5 - v) * WORLD_D)
  return target
}

function loadColor(loader: THREE.TextureLoader, url: string, repeatX = 1, repeatY = 1) {
  return new Promise<THREE.Texture>((resolve, reject) => {
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 8
        texture.wrapS = repeatX !== 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
        texture.wrapT = repeatY !== 1 ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping
        if (repeatX !== 1 || repeatY !== 1) texture.repeat.set(repeatX, repeatY)
        texture.minFilter = THREE.LinearMipmapLinearFilter
        texture.magFilter = THREE.LinearFilter
        texture.needsUpdate = true
        resolve(texture)
      },
      undefined,
      reject,
    )
  })
}

function cropTexture(source: THREE.Texture, sx: number, sy: number, sw: number, sh: number, repeatX = 2.2, repeatY = 2.2) {
  const image = source.image as HTMLImageElement
  const canvas = document.createElement("canvas")
  canvas.width = Math.max(2, Math.floor(image.width * sw))
  canvas.height = Math.max(2, Math.floor(image.height * sh))
  const ctx = canvas.getContext("2d")
  if (!ctx) return source
  ctx.drawImage(
    image,
    image.width * sx,
    image.height * sy,
    image.width * sw,
    image.height * sh,
    0,
    0,
    canvas.width,
    canvas.height,
  )
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.repeat.set(repeatX, repeatY)
  texture.needsUpdate = true
  return texture
}

function loadTextures() {
  const loader = new THREE.TextureLoader()
  return Promise.all([
    loadColor(loader, facadeDaySrc),
    loadColor(loader, facadeNightSrc),
    loadColor(loader, facadeThenSrc),
    loadColor(loader, stonePathSrc),
    loadColor(loader, kilnBrickSrc, 3, 3),
  ]).then(([facadeDay, facadeNight, facadeThen, stonePath, brick]) => {
    const plaster = cropTexture(facadeDay, 0.72, 0.04, 0.26, 0.42, 2.6, 2.2)
    const stone = cropTexture(stonePath, 0.45, 0.02, 0.52, 0.5, 2.4, 1.6)
    const dirt = cropTexture(stonePath, 0.0, 0.62, 0.58, 0.36, 5, 5)
    return { facadeDay, facadeNight, facadeThen, plaster, stone, dirt, brick } satisfies Textures
  })
}

function hitsHouse(u: number, v: number, pad = 0.018) {
  const x = (u - 0.5) * WORLD_W
  const z = (0.5 - v) * WORLD_D
  for (const house of HOUSES) {
    const hx = (house.u - 0.5) * WORLD_W
    const hz = (0.5 - house.v) * WORLD_D
    const dx = x - hx
    const dz = z - hz
    const c = Math.cos(-house.yaw)
    const s = Math.sin(-house.yaw)
    const lx = dx * c - dz * s
    const lz = dx * s + dz * c
    if (Math.abs(lx) < house.w * 0.52 + pad * WORLD_W && Math.abs(lz) < house.d * 0.52 + pad * WORLD_D) {
      return true
    }
  }
  const kilnX = (0.188 - 0.5) * WORLD_W
  const kilnZ = (0.5 - 0.44) * WORLD_D
  if (Math.hypot(x - kilnX, z - kilnZ) < 1.35) return true
  const wellX = (0.61 - 0.5) * WORLD_W
  const wellZ = (0.5 - 0.175) * WORLD_D
  if (Math.hypot(x - wellX, z - wellZ) < 0.9) return true
  const figX = (0.78 - 0.5) * WORLD_W
  const figZ = (0.5 - 0.62) * WORLD_D
  if (Math.hypot(x - figX, z - figZ) < 1.15) return true
  return false
}

function tryWalk(walk: Walk, du: number, dv: number) {
  const candidates: [number, number][] = [
    [walk.u + du, walk.v + dv],
    [walk.u + du, walk.v],
    [walk.u, walk.v + dv],
  ]
  for (const [nu, nv] of candidates) {
    const u = THREE.MathUtils.clamp(nu, 0.08, 0.92)
    const v = THREE.MathUtils.clamp(nv, 0.07, 0.9)
    if (hitsHouse(u, v, 0.02)) continue
    const rise = elevation(u, v) - elevation(walk.u, walk.v)
    if (rise > 0.55 && !onStair(u, v)) continue
    if (rise < -0.9) continue
    walk.u = u
    walk.v = v
    return
  }
}

function Terrain({ textures, then }: { textures: Textures; then: boolean }) {
  const geometry = useMemo(() => {
    const mesh = new THREE.PlaneGeometry(WORLD_W, WORLD_D, 150, 86)
    mesh.rotateX(-Math.PI / 2)
    const pos = mesh.attributes.position
    const uv = mesh.attributes.uv
    const colors = new Float32Array(pos.count * 3)
    const top = new THREE.Color(then ? "#cbb289" : "#c4a06c")
    const riser = new THREE.Color(then ? "#a88862" : "#8f7350")
    const path = new THREE.Color("#c9ae86")
    const tint = new THREE.Color()
    for (let i = 0; i < pos.count; i += 1) {
      const u = uv.getX(i)
      const v = uv.getY(i)
      pos.setY(i, elevation(u, v))
      const t = (v * BANDS) % 1
      const isRiser = t < 0.15 && !onStair(u, v)
      tint.copy(isRiser ? riser : onStair(u, v) ? path : top)
      const vary = 0.94 + Math.sin(u * 40 + v * 18) * 0.06
      tint.multiplyScalar(vary)
      colors[i * 3] = tint.r
      colors[i * 3 + 1] = tint.g
      colors[i * 3 + 2] = tint.b
    }
    pos.needsUpdate = true
    mesh.setAttribute("color", new THREE.BufferAttribute(colors, 3))
    mesh.computeVertexNormals()
    return mesh
  }, [then])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial
        map={textures.dirt}
        vertexColors
        roughness={0.97}
        metalness={0}
      />
    </mesh>
  )
}

function House({
  spec,
  textures,
  night,
  then,
}: {
  spec: HouseSpec
  textures: Textures
  night: boolean
  then: boolean
}) {
  const pos = useMemo(() => uvToWorld(spec.u, spec.v, new THREE.Vector3()), [spec.u, spec.v])
  const facade = then ? textures.facadeThen : night ? textures.facadeNight : textures.facadeDay
  const bodyH = then && spec.id === "upper-far" ? spec.h * 0.7 : spec.h
  const y = pos.y + bodyH * 0.5 - 0.16
  return (
    <group position={[pos.x, 0, pos.z]} rotation={[0, spec.yaw, 0]}>
      <mesh position={[0, y, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.w, bodyH, spec.d]} />
        <meshStandardMaterial map={textures.plaster} color={then ? "#c9ab86" : "#d4b48c"} roughness={0.92} metalness={0} />
      </mesh>
      <mesh position={[0, y, spec.d * 0.501]} castShadow>
        <planeGeometry args={[spec.w * 0.98, bodyH * 0.96]} />
        <meshStandardMaterial map={facade} roughness={0.86} metalness={0} />
      </mesh>
      <mesh position={[0, pos.y + bodyH + 0.09, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.w + 0.28, 0.18, spec.d + 0.28]} />
        <meshStandardMaterial color={then ? "#b79a74" : "#b38a60"} roughness={0.95} metalness={0} />
      </mesh>
      {night && !then ? (
        <mesh position={[0.32, y + 0.02, spec.d * 0.52]} renderOrder={2}>
          <planeGeometry args={[0.4, 0.48]} />
          <meshBasicMaterial color="#ffb45a" toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  )
}

function Kiln({ textures, night }: { textures: Textures; night: boolean }) {
  const pos = useMemo(() => uvToWorld(0.188, 0.44, new THREE.Vector3()), [])
  return (
    <group position={[pos.x, pos.y, pos.z]} rotation={[0, 0.28, 0]}>
      <mesh position={[0, 1.15, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[1.12, 1.32, 1.3, 22]} />
        <meshStandardMaterial map={textures.brick} roughness={0.9} metalness={0} />
      </mesh>
      <mesh position={[0, 2.55, 0]} castShadow>
        <cylinderGeometry args={[0.16, 1.08, 1.7, 22]} />
        <meshStandardMaterial map={textures.brick} roughness={0.9} metalness={0} />
      </mesh>
      <mesh position={[0, 3.45, 0]} castShadow>
        <cylinderGeometry args={[0.2, 0.22, 0.35, 12]} />
        <meshStandardMaterial color="#4a3a32" roughness={0.8} metalness={0} />
      </mesh>
      {night ? <pointLight position={[0.55, 1.1, 0.85]} color="#ff8940" intensity={2.2} distance={7} /> : null}
    </group>
  )
}

function Well() {
  const pos = useMemo(() => uvToWorld(0.61, 0.175, new THREE.Vector3()), [])
  return (
    <group position={[pos.x, pos.y, pos.z]}>
      <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.8, 0.86, 0.8, 24, 1, true]} />
        <meshStandardMaterial color="#9a8164" roughness={0.95} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.8, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <ringGeometry args={[0.56, 0.9, 24]} />
        <meshStandardMaterial color="#8a7358" roughness={0.96} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, 0.18, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.56, 20]} />
        <meshStandardMaterial color="#2a4a48" roughness={0.28} metalness={0.08} />
      </mesh>
    </group>
  )
}

function LongStair({ textures }: { textures: Textures }) {
  const steps = useMemo(() => {
    const list: { position: [number, number, number]; rotation: [number, number, number] }[] = []
    const point = new THREE.Vector3()
    const next = new THREE.Vector3()
    const count = 40
    for (let i = 0; i < count; i += 1) {
      const t = i / (count - 1)
      const f = t * (STAIR.length - 1)
      const i0 = Math.floor(f)
      const i1 = Math.min(i0 + 1, STAIR.length - 1)
      const lt = f - i0
      const u = THREE.MathUtils.lerp(STAIR[i0][0], STAIR[i1][0], lt)
      const v = THREE.MathUtils.lerp(STAIR[i0][1], STAIR[i1][1], lt)
      const u2 = i1 < STAIR.length - 1 ? THREE.MathUtils.lerp(STAIR[i1][0], STAIR[Math.min(i1 + 1, STAIR.length - 1)][0], lt) : u + 0.01
      const v2 = i1 < STAIR.length - 1 ? THREE.MathUtils.lerp(STAIR[i1][1], STAIR[Math.min(i1 + 1, STAIR.length - 1)][1], lt) : v + 0.02
      uvToWorld(u, v, point, 0.08)
      uvToWorld(u2, v2, next, 0.08)
      const yaw = Math.atan2(point.x - next.x, point.z - next.z)
      list.push({ position: [point.x, point.y, point.z], rotation: [0, yaw, 0] })
    }
    return list
  }, [])

  return (
    <group>
      {steps.map((step, index) => (
        <mesh key={index} position={step.position} rotation={step.rotation} castShadow receiveShadow>
          <boxGeometry args={[1.42, 0.15, 0.48]} />
          <meshStandardMaterial map={textures.stone} color="#c4a882" roughness={0.95} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}

function Walls({ textures }: { textures: Textures }) {
  const segments = useMemo(() => {
    const list: { position: [number, number, number]; size: [number, number, number] }[] = []
    const point = new THREE.Vector3()
    const step = 0.02
    for (let band = 2; band < BANDS; band += 1) {
      const v = band / BANDS + 0.01
      let run: number | null = null
      const flush = (end: number) => {
        if (run === null) return
        if (end - run > 0.05) {
          const mid = (run + end) * 0.5
          uvToWorld(mid, v, point, 0.38)
          list.push({
            position: [point.x, point.y, point.z],
            size: [(end - run) * WORLD_W * 0.96, 0.88, 0.24],
          })
        }
        run = null
      }
      for (let u = 0.08; u <= 0.92; u += step) {
        const inCourt = v < 0.38 && u > 0.2 && u < 0.78
        const blocked = inCourt || onStair(u, v) || stairWidth(u, v) < 0.055 || hitsHouse(u, v, 0.03)
        if (!blocked && run === null) run = u
        if (blocked) flush(u)
      }
      flush(0.92)
    }
    return list
  }, [])

  return (
    <group>
      {segments.map((seg, index) => (
        <mesh key={index} position={seg.position} castShadow receiveShadow>
          <boxGeometry args={seg.size} />
          <meshStandardMaterial map={textures.stone} color="#b89a78" roughness={0.96} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}

function FigTree() {
  const pos = useMemo(() => uvToWorld(0.78, 0.62, new THREE.Vector3()), [])
  const leaves = useMemo(() => {
    const list: { position: [number, number, number]; scale: [number, number, number]; color: string }[] = []
    for (let i = 0; i < 16; i += 1) {
      const a = (i / 16) * Math.PI * 2 + 0.2
      const r = 0.55 + (i % 4) * 0.32
      const y = 2.45 + (i % 5) * 0.3
      list.push({
        position: [Math.cos(a) * r, y, Math.sin(a) * r * 0.88],
        scale: [1.2 + (i % 3) * 0.2, 0.85 + (i % 4) * 0.12, 1.1 + (i % 2) * 0.2],
        color: i % 2 === 0 ? "#3a6a30" : "#2a5224",
      })
    }
    list.push({ position: [0, 3.25, 0], scale: [1.85, 1.2, 1.7], color: "#315826" })
    return list
  }, [])
  return (
    <group position={[pos.x, pos.y, pos.z]}>
      <mesh position={[0, 1.25, 0]} rotation={[0, 0, 0.08]} castShadow>
        <cylinderGeometry args={[0.15, 0.28, 2.6, 8]} />
        <meshStandardMaterial color="#4a3424" roughness={0.95} metalness={0} />
      </mesh>
      {leaves.map((leaf, index) => (
        <mesh key={index} position={leaf.position} scale={leaf.scale} castShadow>
          <sphereGeometry args={[0.62, 9, 7]} />
          <meshStandardMaterial color={leaf.color} roughness={0.86} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}

function Shrubs() {
  const items = useMemo(() => {
    const list: { position: [number, number, number]; scale: number; color: string }[] = []
    const point = new THREE.Vector3()
    for (let i = 0; i < 64; i += 1) {
      const n1 = Math.sin(i * 127.1 + 0.3) * 43758.5453
      const n2 = Math.sin(i * 91.7 + 1.7) * 23421.631
      const u = (n1 - Math.floor(n1)) * 0.82 + 0.09
      const v = (n2 - Math.floor(n2)) * 0.82 + 0.09
      if (onStair(u, v) || hitsHouse(u, v, 0.045) || stairWidth(u, v) < 0.07) continue
      if (v < 0.24 && u > 0.26 && u < 0.72) continue
      uvToWorld(u, v, point, 0.26)
      list.push({
        position: [point.x, point.y, point.z],
        scale: 0.5 + (i % 5) * 0.11,
        color: i % 3 === 0 ? "#5a6b3a" : "#4a5c32",
      })
    }
    return list
  }, [])
  return (
    <group>
      {items.map((item, index) => (
        <mesh key={index} position={item.position} scale={item.scale} castShadow>
          <sphereGeometry args={[0.42, 7, 6]} />
          <meshStandardMaterial color={item.color} roughness={0.9} metalness={0} />
        </mesh>
      ))}
    </group>
  )
}

function Ridges({ night, then }: { night: boolean; then: boolean }) {
  const color = night ? "#2a3340" : then ? "#b39a72" : "#8d7a54"
  return (
    <group>
      <mesh position={[0, -1.5, -22]} rotation={[-0.18, 0, 0]} receiveShadow>
        <boxGeometry args={[80, 16, 14]} />
        <meshStandardMaterial color={color} roughness={1} metalness={0} />
      </mesh>
    </group>
  )
}

function Village({
  textures,
  night,
  then,
  motion,
  pins,
  panZoom,
  focus,
}: {
  textures: Textures
  night: boolean
  then: boolean
  motion: boolean
  pins: PinRefMap
  panZoom: PanZoomRefs
  focus: string | null
}) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera
  const size = useThree((state) => state.size)
  const gl = useThree((state) => state.gl)
  const scene = useThree((state) => state.scene)
  const walk = useRef<Walk>({ ...START_WALK })
  const lastPos = useRef({ x: 0, y: 0, primed: false })
  const focusGoal = useRef<Walk | null>(null)
  const world = useMemo(() => new THREE.Vector3(), [])
  const projected = useMemo(() => new THREE.Vector3(), [])
  const aerialTarget = useMemo(() => new THREE.Vector3(0.4, 4.1, 0.4), [])
  const aerialPos = useMemo(() => new THREE.Vector3(), [])
  const streetPos = useMemo(() => new THREE.Vector3(), [])
  const streetLook = useMemo(() => new THREE.Vector3(), [])
  const camPos = useMemo(() => new THREE.Vector3(), [])
  const camLook = useMemo(() => new THREE.Vector3(), [])
  const focusUsed = useRef<string | null>(null)
  const sky = night ? 0x141c28 : 0xc5c0b0

  useEffect(() => {
    scene.fog = new THREE.Fog(sky, 36, 80)
    return () => {
      scene.fog = null
    }
  }, [night, scene, sky])

  useEffect(() => {
    if (focus && focus !== focusUsed.current && APPROACH[focus]) {
      focusGoal.current = { ...APPROACH[focus] }
      focusUsed.current = focus
    }
    if (!focus) {
      focusUsed.current = null
      focusGoal.current = null
    }
  }, [focus])

  useFrame((_, delta) => {
    const zoom = THREE.MathUtils.clamp(panZoom.zoom.current, ZOOM_MIN, ZOOM_MAX)
    const t = smoothstep(STREET_IN, STREET_FULL, zoom)
    const pos = panZoom.pos.current
    if (!lastPos.current.primed) {
      lastPos.current = { x: pos.x, y: pos.y, primed: true }
    }
    const dx = pos.x - lastPos.current.x
    const dy = pos.y - lastPos.current.y
    lastPos.current.x = pos.x
    lastPos.current.y = pos.y

    const goal = focusGoal.current
    if (goal && t > 0.28) {
      const k = motion ? Math.min(delta * 2.2, 1) : 1
      const nextU = walk.current.u + (goal.u - walk.current.u) * k
      const nextV = walk.current.v + (goal.v - walk.current.v) * k
      if (!hitsHouse(nextU, nextV, 0.02)) {
        walk.current.u = nextU
        walk.current.v = nextV
      }
      walk.current.yaw += (goal.yaw - walk.current.yaw) * k
      walk.current.pitch += (goal.pitch - walk.current.pitch) * k
      if (Math.hypot(goal.u - walk.current.u, goal.v - walk.current.v) < 0.012) focusGoal.current = null
    } else if (t > 0.18) {
      walk.current.yaw -= dx * 0.0048
      walk.current.pitch = THREE.MathUtils.clamp(walk.current.pitch - dy * 0.0006, -0.4, 0.32)
      const step = (motion ? 0.012 : 0.01) * (0.4 + t)
      const forward = -dy * step
      const strafe = (motion ? dx : 0) * step * 0.1
      const yaw = walk.current.yaw
      const du = (Math.sin(yaw) * -forward + Math.cos(yaw) * strafe) / WORLD_W
      const dv = (Math.cos(yaw) * forward + Math.sin(yaw) * strafe) / WORLD_D
      tryWalk(walk.current, du, dv)
    }

    uvToWorld(walk.current.u, walk.current.v, world)
    streetPos.set(world.x, world.y + EYE, world.z)
    streetLook.set(
      streetPos.x - Math.sin(walk.current.yaw) * 6,
      streetPos.y + Math.sin(walk.current.pitch) * 6,
      streetPos.z - Math.cos(walk.current.yaw) * 6,
    )

    const dist = 26.5 / Math.max(zoom, 0.75)
    const panFactor = motion ? Math.max(0, 1 - t) * Math.max(0, zoom - 0.95) : 0
    aerialTarget.set(
      0.2 + THREE.MathUtils.clamp((-pos.x / Math.max(size.width, 1)) * 6 * panFactor, -5.5, 5.5),
      4.0,
      0.6 + THREE.MathUtils.clamp((pos.y / Math.max(size.height, 1)) * 4 * panFactor, -3.2, 3.8),
    )
    const yaw = motion && t < 0.7 ? THREE.MathUtils.clamp(-pos.x / 920, -0.32, 0.32) : 0.06
    const pitch = (motion ? 0.62 : 0.6) + (motion && t < 0.7 ? THREE.MathUtils.clamp(pos.y / 1100, -0.08, 0.1) : 0)
    aerialPos.set(
      aerialTarget.x + Math.sin(yaw) * dist * Math.cos(pitch),
      aerialTarget.y + Math.sin(pitch) * dist,
      aerialTarget.z + Math.cos(yaw) * dist * Math.cos(pitch),
    )

    const ease = motion ? t * t * (3 - 2 * t) : t > 0.5 ? 1 : 0
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.setHex(sky)
      scene.fog.near = THREE.MathUtils.lerp(38, 18, ease)
      scene.fog.far = THREE.MathUtils.lerp(82, 52, ease)
    }
    camPos.lerpVectors(aerialPos, streetPos, ease)
    camLook.lerpVectors(aerialTarget, streetLook, ease)
    camera.position.copy(camPos)
    camera.lookAt(camLook)
    camera.fov = THREE.MathUtils.lerp(FOV_AERIAL, FOV_STREET, ease)
    camera.near = ease > 0.55 ? 0.1 : 0.25
    camera.far = 80
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()

    const pinMap = pins.current
    if (pinMap) {
      for (const place of places) {
        const el = pinMap[place.slug]
        if (!el) continue
        const u = place.x / 100
        const v = 1 - place.y / 100
        uvToWorld(u, v, world, place.slug === "kiln" ? 3.7 : place.slug === "fig" ? 3.3 : 2.35)
        projected.copy(world).project(camera)
        const onScreen = projected.z > -1 && projected.z < 1 && Math.abs(projected.x) < 0.98 && Math.abs(projected.y) < 0.98
        el.style.left = `${(projected.x * 0.5 + 0.5) * size.width}px`
        el.style.top = `${(-projected.y * 0.5 + 0.5) * size.height}px`
        el.style.visibility = onScreen ? "visible" : "hidden"
        el.style.opacity = ease > 0.8 ? "0.55" : "1"
      }
    }

    gl.setClearColor(sky, 1)
  })

  return (
    <group>
      <hemisphereLight args={[night ? 0x9aa6b8 : 0xf2eadc, night ? 0x1a1612 : 0x6f5a44, night ? 0.62 : 0.85]} />
      <ambientLight intensity={night ? 0.4 : 0.28} color={night ? 0x7a8aaa : 0xfff6e8} />
      <directionalLight
        position={[10, 18, 12]}
        intensity={night ? 0.5 : 1.05}
        color={night ? 0x8aa0c8 : 0xfff3dc}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-bias={-0.0008}
        shadow-normalBias={0.05}
        shadow-camera-near={1}
        shadow-camera-far={70}
        shadow-camera-left={-32}
        shadow-camera-right={32}
        shadow-camera-top={28}
        shadow-camera-bottom={-28}
      />
      <directionalLight position={[-8, 8, 6]} intensity={night ? 0.1 : 0.46} color={0xffe6c8} />
      <Terrain textures={textures} then={then} />
      <Ridges night={night} then={then} />
      {HOUSES.map((spec) => (
        <House key={spec.id} spec={spec} textures={textures} night={night} then={then} />
      ))}
      <Kiln textures={textures} night={night} />
      <Well />
      <LongStair textures={textures} />
      <Walls textures={textures} />
      <FigTree />
      <Shrubs />
    </group>
  )
}

function Loader({
  night,
  then,
  motion,
  pins,
  panZoom,
  focus,
}: {
  night: boolean
  then: boolean
  motion: boolean
  pins: PinRefMap
  panZoom: PanZoomRefs
  focus: string | null
}) {
  const [textures, setTextures] = useState<Textures | null>(null)

  useEffect(() => {
    let cancelled = false
    const held: THREE.Texture[] = []
    loadTextures()
      .then((pack) => {
        if (cancelled) {
          for (const texture of Object.values(pack)) texture.dispose()
          return
        }
        held.push(...Object.values(pack))
        setTextures(pack)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
      for (const texture of held) texture.dispose()
    }
  }, [])

  if (!textures) return null
  return (
    <Village
      textures={textures}
      night={night}
      then={then}
      motion={motion}
      pins={pins}
      panZoom={panZoom}
      focus={focus}
    />
  )
}

export function HillScene({
  night,
  then,
  motion,
  pins,
  panZoom,
  focus = null,
}: {
  night: boolean
  then: boolean
  motion: boolean
  pins: PinRefMap
  panZoom: PanZoomRefs
  focus?: string | null
}) {
  return (
    <Canvas
      className="cw-scene"
      shadows
      camera={{ fov: FOV_AERIAL, near: 0.25, far: 80, position: [0, 16, 24] }}
      dpr={[1, 1.75]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace
        gl.setClearColor(0xc5c0b0, 1)
      }}
    >
      <Loader night={night} then={then} motion={motion} pins={pins} panZoom={panZoom} focus={focus} />
    </Canvas>
  )
}
