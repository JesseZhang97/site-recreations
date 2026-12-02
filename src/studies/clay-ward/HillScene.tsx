import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useState, type MutableRefObject, type RefObject } from "react"
import * as THREE from "three"
import daySrc from "./assets/hill-day.jpg"
import nightSrc from "./assets/hill-night.jpg"
import thenDaySrc from "./assets/hill-then.jpg"
import thenNightSrc from "./assets/hill-then-night.jpg"
import heightSrc from "./assets/hill-height.png"
import { places, type Place } from "./places"

const PLANE_W = 16 / 9
const PLANE_H = 1
const DISP = 0.18
const ZBIAS = 0.03
const FOV = 32
const SEG_X = 192
const SEG_Y = 108

export type PanZoomRefs = {
  pos: MutableRefObject<{ x: number; y: number }>
  zoom: MutableRefObject<number>
}

export type PinRefMap = RefObject<Record<string, HTMLButtonElement | null>>

const colorSources = {
  day: daySrc,
  night: nightSrc,
  thenDay: thenDaySrc,
  thenNight: thenNightSrc,
} as const

type ColorKey = keyof typeof colorSources

type HeightGrid = { values: Float32Array; cols: number; rows: number }

type Loaded = {
  colors: Record<ColorKey, THREE.Texture>
  height: HeightGrid
  geometry: THREE.PlaneGeometry
}

function activeKey(night: boolean, then: boolean): ColorKey {
  if (then && night) return "thenNight"
  if (then) return "thenDay"
  if (night) return "night"
  return "day"
}

function coverDistance(aspect: number) {
  const fov = (FOV * Math.PI) / 180
  const zH = PLANE_H / 2 / Math.tan(fov / 2)
  const zW = PLANE_W / 2 / (Math.tan(fov / 2) * aspect)
  return Math.min(zH, zW) * 0.90
}

function sampleHeight(height: HeightGrid, u: number, v: number) {
  const x = THREE.MathUtils.clamp(u, 0, 1) * (height.cols - 1)
  const y = THREE.MathUtils.clamp(1 - v, 0, 1) * (height.rows - 1)
  const x0 = Math.floor(x)
  const y0 = Math.floor(y)
  const x1 = Math.min(x0 + 1, height.cols - 1)
  const y1 = Math.min(y0 + 1, height.rows - 1)
  const tx = x - x0
  const ty = y - y0
  const { values, cols } = height
  const a = values[y0 * cols + x0]
  const b = values[y0 * cols + x1]
  const c = values[y1 * cols + x0]
  const d = values[y1 * cols + x1]
  return THREE.MathUtils.lerp(THREE.MathUtils.lerp(a, b, tx), THREE.MathUtils.lerp(c, d, tx), ty)
}

function placeWorld(place: Place, height: HeightGrid, target: THREE.Vector3) {
  const u = place.x / 100
  const v = 1 - place.y / 100
  target.set((u - 0.5) * PLANE_W, (v - 0.5) * PLANE_H, ZBIAS + sampleHeight(height, u, v) * DISP)
}

function loadColor(loader: THREE.TextureLoader, url: string) {
  return new Promise<THREE.Texture>((resolve, reject) => {
    loader.load(
      url,
      (texture) => {
        texture.colorSpace = THREE.SRGBColorSpace
        texture.anisotropy = 8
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

function loadHeight() {
  return new Promise<HeightGrid>((resolve, reject) => {
    const image = new Image()
    image.onload = () => {
      const cols = SEG_X + 1
      const rows = SEG_Y + 1
      const canvas = document.createElement("canvas")
      canvas.width = cols
      canvas.height = rows
      const ctx = canvas.getContext("2d", { willReadFrequently: true })
      if (!ctx) {
        reject(new Error("height context"))
        return
      }
      ctx.drawImage(image, 0, 0, cols, rows)
      const pixels = ctx.getImageData(0, 0, cols, rows).data
      const values = new Float32Array(cols * rows)
      for (let i = 0; i < values.length; i += 1) values[i] = pixels[i * 4] / 255
      resolve({ values, cols, rows })
    }
    image.onerror = () => reject(new Error("height image"))
    image.src = heightSrc
  })
}

function displace(geometry: THREE.PlaneGeometry, height: HeightGrid) {
  const pos = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < pos.count; i += 1) {
    pos.setZ(i, ZBIAS + sampleHeight(height, uv.getX(i), uv.getY(i)) * DISP)
  }
  pos.needsUpdate = true
  geometry.computeVertexNormals()
}

function HillTerrain({
  night,
  then,
  motion,
  pins,
  panZoom,
}: {
  night: boolean
  then: boolean
  motion: boolean
  pins: PinRefMap
  panZoom: PanZoomRefs
}) {
  const [pack, setPack] = useState<Loaded | null>(null)
  const camera = useThree((state) => state.camera)
  const size = useThree((state) => state.size)
  const gl = useThree((state) => state.gl)
  const opacities = useMemo(
    () => ({ day: 1, night: 0, thenDay: 0, thenNight: 0 }) as Record<ColorKey, number>,
    [],
  )
  const materials = useMemo(() => ({}) as Partial<Record<ColorKey, THREE.MeshBasicMaterial>>, [])
  const world = useMemo(() => new THREE.Vector3(), [])
  const projected = useMemo(() => new THREE.Vector3(), [])
  const target = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    let cancelled = false
    const loader = new THREE.TextureLoader()
    const textures: THREE.Texture[] = []
    const geometry = new THREE.PlaneGeometry(PLANE_W, PLANE_H, SEG_X, SEG_Y)

    Promise.all([
      Promise.all(
        (Object.entries(colorSources) as [ColorKey, string][]).map(async ([key, url]) => {
          const texture = await loadColor(loader, url)
          textures.push(texture)
          return [key, texture] as const
        }),
      ),
      loadHeight(),
    ])
      .then(([colorEntries, height]) => {
        if (cancelled) {
          geometry.dispose()
          for (const texture of textures) texture.dispose()
          return
        }
        displace(geometry, height)
        setPack({
          colors: Object.fromEntries(colorEntries) as Record<ColorKey, THREE.Texture>,
          height,
          geometry,
        })
      })
      .catch(() => {
        if (!cancelled) geometry.dispose()
      })

    return () => {
      cancelled = true
      geometry.dispose()
      for (const texture of textures) texture.dispose()
    }
  }, [])

  useFrame((_, delta) => {
    if (!pack) return
    const key = activeKey(night, then)
    const speed = motion ? Math.min(delta * 3.2, 1) : 1
    for (const name of Object.keys(colorSources) as ColorKey[]) {
      const next = name === key ? 1 : 0
      opacities[name] += (next - opacities[name]) * speed
      const material = materials[name]
      if (!material) continue
      if (material.map !== pack.colors[name]) {
        material.map = pack.colors[name]
        material.needsUpdate = true
      }
      material.opacity = opacities[name]
      material.visible = opacities[name] > 0.01
      material.depthWrite = opacities[name] > 0.6
    }

    const aspect = size.width / Math.max(size.height, 1)
    const zoom = THREE.MathUtils.clamp(panZoom.zoom.current, 0.7, 2.2)
    const dist = coverDistance(aspect) / zoom
    const visH = 2 * dist * Math.tan(((FOV * Math.PI) / 180) / 2)
    const visW = visH * aspect
    const pos = panZoom.pos.current
    // At the default crop, drag orbits the hillside so the cream
    // window stays filled. Panning only opens up once zoomed in.
    const panFactor = motion ? Math.max(0, zoom - 1) : 0
    const maxPanX = Math.max(0, (PLANE_W - visW) / 2) + 0.03
    const maxPanY = Math.max(0, (PLANE_H - visH) / 2) + 0.03
    const truckX = THREE.MathUtils.clamp(
      -(pos.x / Math.max(size.width, 1)) * visW * panFactor * 0.55,
      -maxPanX,
      maxPanX,
    )
    const truckY = THREE.MathUtils.clamp(
      (pos.y / Math.max(size.height, 1)) * visH * panFactor * 0.55,
      -maxPanY,
      maxPanY,
    )
    target.set(truckX, truckY, ZBIAS + DISP * 0.45)

    const basePitch = motion ? 0.17 : 0.09
    const yaw = motion ? THREE.MathUtils.clamp(-pos.x / 860, -0.32, 0.32) : 0
    const pitch = basePitch + (motion ? THREE.MathUtils.clamp(pos.y / 980, -0.16, 0.2) : 0)
    const cosP = Math.cos(pitch)
    camera.position.set(
      target.x + Math.sin(yaw) * dist * cosP,
      target.y + Math.sin(pitch) * dist,
      target.z + Math.cos(yaw) * dist * cosP,
    )
    camera.lookAt(target)
    camera.updateMatrixWorld()

    const pinMap = pins.current
    if (pinMap) {
      for (const place of places) {
        const el = pinMap[place.slug]
        if (!el) continue
        placeWorld(place, pack.height, world)
        projected.copy(world).project(camera)
        el.style.left = `${(projected.x * 0.5 + 0.5) * size.width}px`
        el.style.top = `${(-projected.y * 0.5 + 0.5) * size.height}px`
        el.style.visibility = projected.z > -1 && projected.z < 1 ? "visible" : "hidden"
      }
    }

    gl.setClearColor(night ? 0x141c28 : 0xefe8dc, 1)
  })

  if (!pack) return null

  return (
    <group>
      <mesh position={[0, 0, -0.05]} renderOrder={0}>
        <boxGeometry args={[PLANE_W + 0.008, PLANE_H + 0.008, 0.06]} />
        <meshBasicMaterial color={night ? 0x1c1814 : 0x6a5844} toneMapped={false} />
      </mesh>
      {(Object.keys(colorSources) as ColorKey[]).map((name, index) => (
        <mesh key={name} geometry={pack.geometry} renderOrder={index + 1}>
          <meshBasicMaterial
            ref={(material) => {
              if (material) materials[name] = material
            }}
            color={0xffffff}
            transparent
            opacity={name === "day" ? 1 : 0}
            depthWrite={name === "day"}
            toneMapped={false}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  )
}

export function HillScene({
  night,
  then,
  motion,
  pins,
  panZoom,
}: {
  night: boolean
  then: boolean
  motion: boolean
  pins: PinRefMap
  panZoom: PanZoomRefs
}) {
  return (
    <Canvas
      className="cw-scene"
      camera={{ fov: FOV, near: 0.08, far: 24, position: [0, 0.2, 2] }}
      dpr={[1, 2]}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        toneMapping: THREE.NoToneMapping,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace
        gl.setClearColor(0xefe8dc, 1)
      }}
    >
      <HillTerrain night={night} then={then} motion={motion} pins={pins} panZoom={panZoom} />
    </Canvas>
  )
}
