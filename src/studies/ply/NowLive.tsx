import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef, useState, type MutableRefObject } from "react"
import * as THREE from "three"
import skySrc from "./assets/sky-hero.jpg"

const PX = 0.01
const CX = 800
const CY = 470

type PathSpec = {
  pts: [number, number][]
  closed?: boolean
  radius?: number
  tip?: number
  z?: number
}

const PATHS: PathSpec[] = [
  {
    pts: [
      [308, 500], [292, 522], [286, 548], [300, 572], [328, 586], [358, 580],
      [380, 555], [394, 518], [402, 470], [406, 420], [406, 375],
    ],
    radius: 0.36,
    tip: 0.22,
  },
  {
    pts: [
      [406, 375], [400, 340], [412, 305], [442, 285], [474, 288], [494, 315],
      [492, 348], [470, 370], [438, 378], [412, 368], [406, 350],
    ],
    closed: true,
    radius: 0.34,
    z: 0.08,
  },
  {
    pts: [
      [406, 350], [412, 395], [408, 448], [418, 502], [448, 542], [488, 558],
      [528, 548], [562, 512],
    ],
    radius: 0.35,
  },
  {
    pts: [
      [562, 512], [598, 450], [628, 380], [658, 328], [700, 298], [745, 286], [790, 300],
    ],
    radius: 0.33,
  },
  {
    pts: [
      [745, 286], [708, 308], [682, 352], [670, 405], [676, 458], [700, 508],
      [745, 542], [795, 550], [842, 532], [872, 490], [885, 440], [878, 388],
      [850, 338], [808, 300], [770, 286], [745, 286],
    ],
    closed: true,
    radius: 0.36,
  },
  {
    pts: [
      [808, 300], [835, 272], [870, 262], [905, 275], [922, 305], [915, 338], [888, 348], [860, 335],
    ],
    radius: 0.3,
    tip: 0.2,
    z: 0.16,
  },
  {
    pts: [
      [885, 400], [905, 350], [940, 305], [980, 288], [1018, 300], [1040, 355],
      [1052, 425], [1060, 495], [1085, 535], [1125, 528],
    ],
    radius: 0.33,
  },
  {
    pts: [
      [1125, 528], [1140, 470], [1148, 390], [1155, 320], [1178, 272], [1215, 260],
      [1248, 285], [1262, 345], [1268, 410], [1272, 480], [1280, 530],
    ],
    radius: 0.34,
  },
  {
    pts: [
      [1280, 530], [1288, 570], [1308, 605], [1340, 622], [1372, 615], [1390, 585],
      [1390, 548], [1370, 520], [1340, 518], [1318, 535],
    ],
    radius: 0.32,
    tip: 0.2,
  },
]

function pxToWorld(x: number, y: number, z = 0) {
  return new THREE.Vector3((x - CX) * PX, (CY - y) * PX, z)
}

function tubeGeometry(spec: PathSpec) {
  const z = spec.z ?? 0
  const points = spec.pts.map(([x, y]) => pxToWorld(x, y, z))
  const closed = Boolean(spec.closed)
  const curve = new THREE.CatmullRomCurve3(points, closed, "catmullrom", 0.18)
  const radius = spec.radius ?? 0.33
  const tubular = Math.max(120, Math.round(curve.getLength() * 42))
  const geometry = new THREE.TubeGeometry(curve, tubular, radius, 36, closed)
  geometry.computeVertexNormals()
  return { geometry, curve, radius, closed }
}

function coverOffset(aspect: number, planeW = 16, planeH = 9) {
  const boxAspect = aspect
  const texAspect = planeW / planeH
  if (boxAspect > texAspect) {
    const visibleH = planeW / boxAspect
    const y0 = (planeH - visibleH) * (0.48 - 0.5)
    return { width: planeW, height: visibleH, y: y0 }
  }
  const visibleW = planeH * boxAspect
  return { width: visibleW, height: planeH, y: 0 }
}

function NowMaterial({ env }: { env: THREE.Texture | null }) {
  return (
    <meshPhysicalMaterial
      color="#edf6ff"
      roughness={0.08}
      metalness={0.08}
      clearcoat={1}
      clearcoatRoughness={0.06}
      iridescence={1}
      iridescenceIOR={1.2}
      iridescenceThicknessRange={[80, 520]}
      envMap={env}
      envMapIntensity={1.55}
      sheen={0.35}
      sheenColor="#9fd0ff"
      specularIntensity={1}
      specularColor="#ffffff"
      reflectivity={0.85}
      toneMapped
    />
  )
}

function NowWord({
  env,
  motion,
  pointer,
}: {
  env: THREE.Texture | null
  motion: boolean
  pointer: MutableRefObject<{ x: number; y: number }>
}) {
  const group = useRef<THREE.Group>(null)
  const tubes = useMemo(() => PATHS.map((spec) => tubeGeometry(spec)), [])

  useEffect(() => () => tubes.forEach((tube) => tube.geometry.dispose()), [tubes])

  useFrame((state) => {
    const g = group.current
    if (!g) return
    const px = pointer.current.x
    const py = pointer.current.y
    const time = state.clock.elapsedTime
    const targetY = motion ? px * 0.16 + Math.sin(time * 0.22) * 0.03 : 0
    const targetX = motion ? -py * 0.1 + Math.cos(time * 0.18) * 0.02 : 0.08
    g.rotation.y += (targetY - g.rotation.y) * 0.06
    g.rotation.x += (targetX - g.rotation.x) * 0.06
  })

  return (
    <group ref={group} rotation={[0.14, -0.16, 0.03]} scale={0.97}>
      {tubes.map((tube, index) => (
        <group key={index}>
          <mesh geometry={tube.geometry} frustumCulled={false}>
            <NowMaterial env={env} />
          </mesh>
          {tube.closed
            ? null
            : [0, 1].map((end) => {
                const t = end
                const p = tube.curve.getPointAt(t)
                return (
                  <mesh key={end} position={p} frustumCulled={false}>
                    <sphereGeometry args={[tube.radius, 28, 20]} />
                    <NowMaterial env={env} />
                  </mesh>
                )
              })}
        </group>
      ))}
    </group>
  )
}

function Sky({ texture }: { texture: THREE.Texture }) {
  return (
    <mesh position={[0, 0, -2.4]} renderOrder={0}>
      <planeGeometry args={[16, 9]} />
      <meshBasicMaterial map={texture} depthWrite={false} toneMapped={false} />
    </mesh>
  )
}

function Lights({ motion }: { motion: boolean }) {
  const key = useRef<THREE.DirectionalLight>(null)
  useFrame((state) => {
    if (!motion || !key.current) return
    const t = state.clock.elapsedTime
    key.current.position.set(-6 + Math.sin(t * 0.17) * 0.8, 7.5, 4.2 + Math.cos(t * 0.15) * 0.6)
  })
  return (
    <>
      <hemisphereLight args={[0xc5e2ff, 0xe8d8c4, 0.55]} />
      <ambientLight intensity={0.14} color={0xf4fbff} />
      <directionalLight ref={key} position={[-6, 7.5, 4.2]} intensity={2.15} color={0xfff3dc} />
      <directionalLight position={[6.5, 2.2, 5]} intensity={0.7} color={0xb7d7ff} />
      <directionalLight position={[0, -3, 6]} intensity={0.22} color={0xffe8d8} />
      <pointLight position={[-4.5, 3.8, 3.2]} intensity={2.4} distance={18} color={0xfff7ea} />
      <directionalLight position={[-7, 1.2, 3]} intensity={0.55} color={0x5ec8ff} />
      <directionalLight position={[7.5, 2.4, 2.5]} intensity={0.42} color={0xff96c8} />
    </>
  )
}

function CameraRig({ motion, pointer }: { motion: boolean; pointer: MutableRefObject<{ x: number; y: number }> }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera
  const size = useThree((s) => s.size)
  const target = useMemo(() => new THREE.Vector3(0, 0.12, 0), [])

  useFrame(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const fov = 28
    camera.fov = fov
    const fovR = (fov * Math.PI) / 180
    const cover = coverOffset(aspect)
    const distH = cover.height / 2 / Math.tan(fovR / 2)
    const distW = cover.width / 2 / (Math.tan(fovR / 2) * aspect)
    const dist = Math.min(distH, distW) * 0.98
    const yaw = motion ? pointer.current.x * 0.04 : 0
    const pitch = 0.1 + (motion ? pointer.current.y * 0.03 : 0)
    camera.position.set(
      target.x + Math.sin(yaw) * dist,
      target.y + Math.sin(pitch) * dist * 0.25 + 0.15,
      target.z + Math.cos(yaw) * dist,
    )
    camera.lookAt(target.x, target.y + cover.y * 0.15, target.z)
    camera.near = 0.2
    camera.far = 80
    camera.updateProjectionMatrix()
  })
  return null
}

function Scene({
  motion,
  pointer,
}: {
  motion: boolean
  pointer: MutableRefObject<{ x: number; y: number }>
}) {
  const gl = useThree((s) => s.gl)
  const [pack, setPack] = useState<{ sky: THREE.Texture; env: THREE.Texture } | null>(null)

  useEffect(() => {
    let cancelled = false
    const loader = new THREE.TextureLoader()
    const held: THREE.Texture[] = []
    loader.load(skySrc, (texture) => {
      if (cancelled) {
        texture.dispose()
        return
      }
      texture.colorSpace = THREE.SRGBColorSpace
      texture.anisotropy = 8
      texture.minFilter = THREE.LinearMipmapLinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.needsUpdate = true
      const pmrem = new THREE.PMREMGenerator(gl)
      const envScene = new THREE.Scene()
      envScene.background = new THREE.Color(0x8eb8e6)
      const skyBall = new THREE.Mesh(
        new THREE.SphereGeometry(12, 24, 16),
        new THREE.MeshBasicMaterial({ map: texture, side: THREE.BackSide }),
      )
      envScene.add(skyBall)
      const sun = new THREE.Mesh(
        new THREE.SphereGeometry(1.8, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xfff6e4 }),
      )
      sun.position.set(-8, 7, -4)
      envScene.add(sun)
      const env = pmrem.fromScene(envScene, 0.03).texture
      pmrem.dispose()
      skyBall.geometry.dispose()
      sun.geometry.dispose()
      held.push(texture, env)
      setPack({ sky: texture, env })
    })
    return () => {
      cancelled = true
      for (const texture of held) texture.dispose()
    }
  }, [gl])

  if (!pack) return null

  return (
    <>
      <CameraRig motion={motion} pointer={pointer} />
      <Lights motion={motion} />
      <Sky texture={pack.sky} />
      <NowWord env={pack.env} motion={motion} pointer={pointer} />
    </>
  )
}

export function NowHero({ onReady }: { onReady?: () => void }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const [motion, setMotion] = useState(() =>
    typeof window === "undefined" ? true : !window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const sync = () => setMotion(!media.matches)
    sync()
    media.addEventListener("change", sync)
    const onMove = (event: PointerEvent) => {
      const wrap = wrapRef.current
      if (!wrap || media.matches) return
      const box = wrap.getBoundingClientRect()
      pointer.current.x = THREE.MathUtils.clamp((event.clientX - box.left) / Math.max(box.width, 1) * 2 - 1, -1, 1)
      pointer.current.y = THREE.MathUtils.clamp((event.clientY - box.top) / Math.max(box.height, 1) * 2 - 1, -1, 1)
    }
    window.addEventListener("pointermove", onMove, { passive: true })
    return () => {
      media.removeEventListener("change", sync)
      window.removeEventListener("pointermove", onMove)
    }
  }, [])

  return (
    <div ref={wrapRef} className="ply-hero-img is-live">
      <img src={skySrc} alt="" onLoad={() => onReady?.()} />
      <Canvas
        className="ply-now-scene"
        camera={{ fov: 28, near: 0.2, far: 80, position: [0, 0.4, 10] }}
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
          gl.setClearColor(0xcfe6f6, 1)
        }}
      >
        <Scene motion={motion} pointer={pointer} />
      </Canvas>
    </div>
  )
}
