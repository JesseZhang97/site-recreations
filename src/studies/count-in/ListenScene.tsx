import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react"
import * as THREE from "three"
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js"
import { TextGeometry } from "three/addons/geometries/TextGeometry.js"
import { Font, FontLoader } from "three/addons/loaders/FontLoader.js"
import { prefersReducedMotion } from "../studioMotion"
import fontUrl from "./archivo-black.typeface.json?url"

type SceneProps = {
  playing: boolean
}

function useFont() {
  const [font, setFont] = useState<Font | null>(null)
  useLayoutEffect(() => {
    const loader = new FontLoader()
    loader.load(fontUrl, (next) => setFont(next))
  }, [])
  return font
}

function useStudioEnv() {
  const { gl } = useThree()
  return useMemo(() => {
    const pmrem = new THREE.PMREMGenerator(gl)
    const room = new RoomEnvironment()
    const texture = pmrem.fromScene(room, 0.04).texture
    room.dispose()
    pmrem.dispose()
    return texture
  }, [gl])
}

function groovesMap() {
  const size = 1024
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")!
  const mid = size / 2
  const image = ctx.createImageData(size, size)
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const dx = x + 0.5 - mid
      const dy = y + 0.5 - mid
      const r = Math.sqrt(dx * dx + dy * dy) / mid
      let v = 180
      if (r > 0.38 && r < 0.985) {
        const ring = 0.5 + 0.5 * Math.sin(r * 540)
        v = 150 + ring * 70
      }
      const i = (y * size + x) * 4
      image.data[i] = v
      image.data[i + 1] = v
      image.data[i + 2] = v
      image.data[i + 3] = 255
    }
  }
  ctx.putImageData(image, 0, 0)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.NoColorSpace
  map.anisotropy = 8
  map.wrapS = map.wrapT = THREE.ClampToEdgeWrapping
  return map
}

function labelRimMap() {
  const size = 1024
  const canvas = document.createElement("canvas")
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext("2d")!
  ctx.clearRect(0, 0, size, size)
  ctx.fillStyle = "#0b0b0b"
  ctx.beginPath()
  ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = "#9a9a9a"
  ctx.font = "42px 'IBM Plex Mono', ui-monospace, monospace"
  ctx.textAlign = "center"
  ctx.textBaseline = "middle"
  const text = "COUNT IN  ·  HALL TONE  ·  WEST FEN  ·  "
  const radius = size * 0.42
  for (let i = 0; i < text.length; i += 1) {
    const angle = (i / text.length) * Math.PI * 2 - Math.PI / 2
    const x = size / 2 + Math.cos(angle) * radius
    const y = size / 2 + Math.sin(angle) * radius
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(angle + Math.PI / 2)
    ctx.fillText(text[i] ?? "", 0, 0)
    ctx.restore()
  }
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  map.anisotropy = 8
  return map
}

function Wordmark({ font, env }: { font: Font; env: THREE.Texture }) {
  const geometry = useMemo(() => {
    const geo = new TextGeometry("COUNT IN", {
      font,
      size: 0.16,
      depth: 0.034,
      curveSegments: 6,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.0045,
      bevelOffset: 0,
      bevelSegments: 2,
    })
    geo.computeBoundingBox()
    const box = geo.boundingBox!
    const mid = new THREE.Vector3()
    box.getCenter(mid)
    geo.translate(-mid.x, -mid.y, -mid.z)
    // A modest italic shear — our lockup, not a copy of another mark.
    geo.applyMatrix4(new THREE.Matrix4().set(1, 0.14, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1))
    geo.computeBoundingBox()
    const size = geo.boundingBox!.getSize(new THREE.Vector3())
    const fit = 0.62 / Math.max(size.x, 0.001)
    geo.scale(fit, fit, 1.2)
    geo.computeVertexNormals()
    return geo
  }, [font])

  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <group rotation={[-Math.PI / 2, 0, -0.36]} position={[0.03, 0.048, -0.05]}>
      <mesh geometry={geometry} castShadow={false}>
        <meshPhysicalMaterial
          color="#d8d4cc"
          metalness={1}
          roughness={0.14}
          envMap={env}
          envMapIntensity={1.55}
          clearcoat={0.8}
          clearcoatRoughness={0.12}
          reflectivity={1}
          toneMapped
        />
      </mesh>
    </group>
  )
}

function Record({ playing, env }: SceneProps & { env: THREE.Texture }) {
  const reduce = prefersReducedMotion()
  const font = useFont()
  const grooves = useMemo(() => groovesMap(), [])
  const rim = useMemo(() => labelRimMap(), [])
  const rig = useRef<THREE.Group>(null)
  const spin = useRef<THREE.Group>(null)
  const enter = useRef(reduce ? 1 : 0)
  const { invalidate } = useThree()

  useEffect(() => {
    grooves.dispose()
    rim.dispose()
  }, [grooves, rim])

  useFrame((_, dt) => {
    if (!reduce && enter.current < 1) {
      enter.current = Math.min(1, enter.current + dt / 1.15)
      invalidate()
    }
    const t = enter.current
    const ease = 1 - (1 - t) ** 3
    if (rig.current) {
      // Fly in on edge, then settle to a slight tilt so the rim stays visible.
      rig.current.position.x = THREE.MathUtils.lerp(-3.2, 0, ease)
      rig.current.position.y = THREE.MathUtils.lerp(0.4, 0, ease)
      rig.current.rotation.z = THREE.MathUtils.lerp(1.42, 0, ease)
      rig.current.rotation.x = THREE.MathUtils.lerp(0.2, 0.22, ease)
      rig.current.rotation.y = THREE.MathUtils.lerp(-0.15, 0, ease)
    }
    if (spin.current && playing && reduce === false && t > 0.85) {
      spin.current.rotation.y += dt * 0.75
    }
  })

  return (
    <group ref={rig}>
      <group ref={spin}>
        <mesh castShadow={false}>
          <cylinderGeometry args={[1, 1, 0.048, 96, 1]} />
          <meshPhysicalMaterial
            color="#f2f2f0"
            roughness={0.32}
            metalness={0.22}
            clearcoat={0.45}
            clearcoatRoughness={0.28}
            envMap={env}
            envMapIntensity={0.55}
            bumpMap={grooves}
            bumpScale={0.012}
            roughnessMap={grooves}
          />
        </mesh>
        <mesh position={[0, 0.028, 0]}>
          <cylinderGeometry args={[0.42, 0.42, 0.01, 64]} />
          <meshStandardMaterial
            color="#0b0b0b"
            roughness={0.45}
            metalness={0.35}
            envMap={env}
            envMapIntensity={0.5}
            map={rim}
          />
        </mesh>
        <mesh>
          <cylinderGeometry args={[0.05, 0.05, 0.09, 32]} />
          <meshStandardMaterial color="#050505" roughness={0.6} metalness={0.1} />
        </mesh>
        <mesh position={[0, 0.035, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.05, 32]} />
          <meshStandardMaterial color="#080808" roughness={0.85} metalness={0} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <torusGeometry args={[0.995, 0.014, 10, 96]} />
          <meshPhysicalMaterial
            color="#e8e8e4"
            roughness={0.22}
            metalness={0.35}
            clearcoat={0.6}
            envMap={env}
            envMapIntensity={0.7}
          />
        </mesh>
        {font ? <Wordmark font={font} env={env} /> : null}
      </group>
    </group>
  )
}

function Lights({ env }: { env: THREE.Texture }) {
  const { scene } = useThree()
  useLayoutEffect(() => {
    scene.environment = env
    return () => {
      scene.environment = null
    }
  }, [env, scene])
  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight position={[-3.2, 5.5, 4.2]} intensity={2.1} color="#fff6ea" />
      <directionalLight position={[4.5, 2.4, -2.5]} intensity={0.85} color="#c9d4e8" />
      <pointLight position={[0.6, 1.8, 1.2]} intensity={1.4} color="#ffffff" distance={8} />
    </>
  )
}

function Stage({ playing }: SceneProps) {
  const env = useStudioEnv()
  return (
    <>
      <Lights env={env} />
      <Record playing={playing} env={env} />
    </>
  )
}

export function ListenScene({ playing }: SceneProps) {
  const reduce = prefersReducedMotion()
  return (
    <Canvas
      className="cin-listen-canvas"
      camera={{ position: [0, 3.55, 2.15], fov: 32, near: 0.1, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      dpr={[1, 1.75]}
      frameloop={reduce && !playing ? "demand" : "always"}
      onCreated={({ gl, camera }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.05
        gl.outputColorSpace = THREE.SRGBColorSpace
        camera.lookAt(0, 0, 0)
      }}
    >
      <color attach="background" args={["#101010"]} />
      <Stage playing={playing} />
    </Canvas>
  )
}
