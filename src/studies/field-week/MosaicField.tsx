import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react"
import * as THREE from "three"
import { prefersReducedMotion } from "../studioMotion"

const PITCH = 9

const vertexShader = /* glsl */ `
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  varying vec2 vUv;

  uniform vec2 uCells;
  uniform float uTime;
  uniform float uSoft;
  uniform float uMotion;
  uniform vec2 uPointer;
  uniform float uPointerOn;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  vec3 rampField(float t) {
    t = clamp(t, 0.0, 1.0);
    vec3 c0 = vec3(0.02, 0.04, 0.025);
    vec3 c1 = vec3(0.012, 0.22, 0.075);
    vec3 c2 = vec3(0.07, 0.46, 0.10);
    vec3 c3 = vec3(0.46, 0.83, 0.16);
    vec3 c4 = vec3(0.82, 0.94, 0.58);
    vec3 c5 = vec3(0.96, 0.97, 0.92);
    if (t < 0.22) return mix(c0, c1, t / 0.22);
    if (t < 0.44) return mix(c1, c2, (t - 0.22) / 0.22);
    if (t < 0.66) return mix(c2, c3, (t - 0.44) / 0.22);
    if (t < 0.84) return mix(c3, c4, (t - 0.66) / 0.18);
    return mix(c4, c5, (t - 0.84) / 0.16);
  }

  vec3 rampSoft(float t) {
    t = clamp(t, 0.0, 1.0);
    vec3 c0 = vec3(0.22, 0.72, 0.11);
    vec3 c1 = vec3(0.48, 0.86, 0.22);
    vec3 c2 = vec3(0.78, 0.92, 0.62);
    vec3 c3 = vec3(0.95, 0.96, 0.90);
    if (t < 0.35) return mix(c0, c1, t / 0.35);
    if (t < 0.7) return mix(c1, c2, (t - 0.35) / 0.35);
    return mix(c2, c3, (t - 0.7) / 0.3);
  }

  float tileLevel(vec2 id, vec2 uv) {
    float n = hash(id);
    float n2 = hash(id + 17.3);
    float t = uTime;
    float w1 = sin(uv.x * 5.2 + uv.y * 1.45 - t * 2.08);
    float w2 = sin(uv.x * 1.25 - uv.y * 3.05 + t * 1.32);
    float w3 = sin((uv.x + uv.y) * 2.2 - t * 0.92);
    float basin = sin(uv.x * 2.05 + uv.y * 0.58 + t * 0.28) * 0.34
      + sin(uv.x * 0.52 - uv.y * 1.65 + 0.4 + t * 0.22) * 0.28;
    float wave = w1 * 0.46 + w2 * 0.3 + w3 * 0.16 + basin;
    float level = wave * 0.5 + 0.5;
    // Keep most of the field in dark-to-lime; white is scatter only.
    level = level * 0.7 + 0.04;
    float scatter = mix(0.1, 0.28, smoothstep(0.42, 0.78, level));
    level += (n - 0.5) * scatter;

    if (uSoft > 0.5) {
      float vertical = smoothstep(0.0, 1.0, uv.y);
      level = mix(0.08, 0.78, vertical) + (n2 - 0.5) * 0.16 + (wave * 0.5) * 0.12;
      if (n > 0.84 && vertical > 0.55) {
        level = mix(level, 0.98, 0.85);
      }
    } else if (level > 0.62 && n > 0.78) {
      float foam = smoothstep(0.62, 0.76, level) * smoothstep(0.78, 0.94, n);
      level = mix(min(level, 0.84), 1.0, foam);
    } else {
      level = min(level, 0.84);
    }

    return clamp(level, 0.0, 1.0);
  }

  void main() {
    vec2 cells = max(uCells, vec2(1.0));
    vec2 p = vUv * cells;
    vec2 id = floor(p);
    vec2 f = fract(p);
    vec2 uv = (id + 0.5) / cells;
    float level = tileLevel(id, uv);

    vec2 q = f - 0.5;
    float hole = 0.0;
    if (uSoft < 0.5 && uMotion > 0.5 && uPointerOn > 0.5) {
      vec2 delta = uv - uPointer;
      float dist = length(delta);
      float reach = 0.07;
      if (dist < reach) {
        hole = 1.0 - dist / reach;
        vec2 dir = delta / max(dist, 1e-5);
        q -= dir * hole * 0.48;
      }
    }

    float gutter = 0.1;
    float halfSpan = 0.5 - gutter;
    float pop = mix(0.0, 0.028, smoothstep(0.45, 0.95, level));
    halfSpan += pop;
    halfSpan *= mix(1.0, 0.08, smoothstep(0.45, 0.82, hole));
    if (halfSpan < 0.04) {
      gl_FragColor = vec4(0.047, 0.071, 0.055, 1.0);
      return;
    }
    float radius = mix(0.1, 0.17, smoothstep(0.2, 0.95, level)) * halfSpan * 2.0;
    float d = roundedBox(q, vec2(halfSpan), radius);
    float aa = max(fwidth(d), 0.002);
    float inside = 1.0 - smoothstep(0.0, aa, d);

    vec3 backdrop = uSoft > 0.5 ? vec3(0.953, 0.937, 0.902) : vec3(0.765, 0.773, 0.745);
    backdrop = mix(backdrop, vec3(0.047, 0.071, 0.055), smoothstep(0.0, 0.55, hole));
    if (inside <= 0.001) {
      gl_FragColor = vec4(backdrop, 1.0);
      return;
    }

    vec2 tileUv = vec2(q.x / max(halfSpan, 1e-4) * 0.5 + 0.5, q.y / max(halfSpan, 1e-4) * 0.5 + 0.5);
    float shade = clamp(0.5 + dot(tileUv - 0.5, vec2(0.85, -0.8)), 0.0, 1.0);
    float bevelAmt = mix(0.04, 0.55, pow(smoothstep(0.18, 0.96, level), 1.35));
    float inset = smoothstep(0.02, -halfSpan * 0.55, d);
    vec3 color = uSoft > 0.5 ? rampSoft(level) : rampField(level);
    color *= mix(1.0, mix(0.72, 1.2, shade), bevelAmt);
    color *= mix(1.0, 0.9, inset * (1.0 - level * 0.45) * 0.8);
    color += pow(shade, 9.0) * bevelAmt * 0.12 * vec3(0.9, 1.0, 0.75);

    gl_FragColor = vec4(mix(backdrop, color, inside), 1.0);
  }
`

export function MosaicField({ variant = "field" }: { variant?: "field" | "soft" }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const pointerRef = useRef({ x: 0.5, y: 0.5, on: 0 })
  const soft = variant === "soft"

  useEffect(() => {
    const root = rootRef.current
    if (!root) return

    const reduce = prefersReducedMotion()
    const renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: false,
      powerPreference: "high-performance",
    })
    renderer.setClearColor(soft ? 0xf3efe6 : 0xc3c5be, 1)
    renderer.outputColorSpace = THREE.LinearSRGBColorSpace
    const canvas = renderer.domElement
    canvas.style.width = "100%"
    canvas.style.height = "100%"
    canvas.style.display = "block"
    root.appendChild(canvas)

    const uniforms = {
      uCells: { value: new THREE.Vector2(40, 28) },
      uTime: { value: reduce ? 0.85 : 0 },
      uSoft: { value: soft ? 1 : 0 },
      uMotion: { value: reduce ? 0 : 1 },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uPointerOn: { value: 0 },
    }

    const scene = new THREE.Scene()
    const camera = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0.1, 10)
    camera.position.z = 1
    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      toneMapped: false,
    })
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material)
    scene.add(mesh)

    const setSize = () => {
      const width = Math.max(1, root.clientWidth)
      const height = Math.max(1, root.clientHeight)
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      uniforms.uCells.value.set(
        Math.max(16, Math.round(width / PITCH)),
        Math.max(10, Math.round(height / PITCH)),
      )
    }

    setSize()
    const observer = new ResizeObserver(setSize)
    observer.observe(root)

    const media = window.matchMedia("(prefers-reduced-motion: reduce)")
    const syncMotion = () => {
      const off = media.matches
      uniforms.uMotion.value = off ? 0 : 1
      if (off) {
        uniforms.uTime.value = 0.85
        uniforms.uPointerOn.value = 0
      }
    }
    syncMotion()
    media.addEventListener("change", syncMotion)

    let frame = 0
    const start = performance.now()
    const tick = () => {
      frame = window.requestAnimationFrame(tick)
      if (uniforms.uMotion.value > 0.5) {
        uniforms.uTime.value = (performance.now() - start) / 1000
        const pointer = pointerRef.current
        uniforms.uPointer.value.set(pointer.x, pointer.y)
        uniforms.uPointerOn.value = pointer.on
      }
      renderer.render(scene, camera)
    }
    tick()

    return () => {
      window.cancelAnimationFrame(frame)
      media.removeEventListener("change", syncMotion)
      observer.disconnect()
      scene.remove(mesh)
      mesh.geometry.dispose()
      material.dispose()
      renderer.dispose()
      canvas.remove()
    }
  }, [soft])

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (soft || prefersReducedMotion()) return
    const root = rootRef.current
    if (!root) return
    const rect = root.getBoundingClientRect()
    pointerRef.current.x = (event.clientX - rect.left) / Math.max(rect.width, 1)
    pointerRef.current.y = 1 - (event.clientY - rect.top) / Math.max(rect.height, 1)
    pointerRef.current.on = 1
  }

  function onPointerLeave() {
    pointerRef.current.on = 0
  }

  return (
    <div
      ref={rootRef}
      className={`fw-grid${soft ? " fw-grid-soft" : ""}`}
      aria-hidden="true"
      onPointerMove={soft ? undefined : onPointerMove}
      onPointerLeave={soft ? undefined : onPointerLeave}
    />
  )
}
