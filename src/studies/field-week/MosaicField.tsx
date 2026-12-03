import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from "react"
import * as THREE from "three"
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js"
import { prefersReducedMotion } from "../studioMotion"

const PITCH = 9

const tileLogic = /* glsl */ `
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
    vec3 c0 = vec3(0.14, 0.55, 0.10);
    vec3 c1 = vec3(0.22, 0.72, 0.11);
    vec3 c2 = vec3(0.48, 0.86, 0.22);
    vec3 c3 = vec3(0.78, 0.92, 0.62);
    vec3 c4 = vec3(0.95, 0.96, 0.90);
    if (t < 0.28) return mix(c0, c1, t / 0.28);
    if (t < 0.52) return mix(c1, c2, (t - 0.28) / 0.24);
    if (t < 0.76) return mix(c2, c3, (t - 0.52) / 0.24);
    return mix(c3, c4, (t - 0.76) / 0.24);
  }

  float ledeWell(vec2 uv, vec2 id) {
    // Rectangular basin, nearly flat top, sub-tile column rag only.
    vec2 p = uv - vec2(0.50, 0.228);
    vec2 b = vec2(0.72, 0.248);
    float d = roundedBox(p, b, 0.022);
    d += (hash(vec2(id.x, 11.0)) - 0.5) * 0.005;
    return 1.0 - smoothstep(-0.003, 0.010, d);
  }

  float softKeep(vec2 id, vec2 uv) {
    float n = hash(id);
    float vertical = clamp(uv.y, 0.0, 1.0);
    float ridge = 0.70
      + sin(uv.x * 6.2) * 0.003
      + (hash(vec2(id.x, 3.1)) - 0.5) * 0.004;
    float above = (vertical - ridge) / 0.016;
    float density;
    if (above < -1.0) {
      density = 1.05;
    } else if (above < 0.0) {
      density = 0.90;
    } else if (above < 0.85) {
      density = 0.10;
    } else {
      density = 0.0;
    }
    return step(hash(id + 4.7), density);
  }

  float tileLevel(vec2 id, vec2 uv) {
    float n = hash(id);
    float n2 = hash(id + 17.3);
    float t = uTime;
    float primary = sin(uv.y * 11.0 - uv.x * 0.7 - (t - 0.85) * 1.05 + 1.57);
    float secondary = sin(uv.y * 5.6 + uv.x * 1.15 - (t - 0.85) * 0.48 + 0.4);
    float lateral = sin(uv.x * 2.4 + uv.y * 0.9 + (t - 0.85) * 0.55);
    float wave = primary * 0.62 + secondary * 0.30 + lateral * 0.12;
    float s = clamp(wave, -1.0, 1.0);
    float crest = pow(max(s, 0.0), 0.68);
    float trough = pow(max(-s, 0.0), 0.90);
    float level = 0.5 + 0.5 * (crest - trough);
    level = mix(0.03, 0.76, level);
    float scatter = mix(0.04, 0.10, smoothstep(0.36, 0.68, level));
    level += (n - 0.5) * scatter;

    if (uSoft > 0.5) {
      float vertical = clamp(uv.y, 0.0, 1.0);
      level = mix(0.16, 0.62, pow(smoothstep(0.0, 0.70, vertical), 0.85)) + (n2 - 0.5) * 0.04 + wave * 0.03;
      float foamBand = smoothstep(0.52, 0.62, vertical) * (1.0 - smoothstep(0.72, 0.82, vertical));
      level = mix(level, 0.99, foamBand * mix(0.78, 1.0, smoothstep(0.18, 0.50, n)));
    } else {
      float crestAmt = smoothstep(0.42, 0.62, level);
      float cluster = hash(floor(id * 0.5) + 9.1);
      float foam = crestAmt * mix(0.80, 1.0, smoothstep(0.22, 0.62, n)) * mix(0.92, 1.0, cluster);
      level = mix(min(level, 0.80), 1.0, foam);
    }

    return clamp(level, 0.0, 1.0);
  }
`

const vertexShader = /* glsl */ `
  precision highp float;

  attribute vec2 aCell;

  uniform vec2 uCells;
  uniform float uTime;
  uniform float uSoft;
  uniform float uMotion;
  uniform vec2 uPointer;
  uniform float uPointerOn;

  varying vec3 vNormal;
  varying vec3 vAlbedo;
  varying vec2 vTopUv;
  varying float vAlive;
  varying float vLevel;

  ${tileLogic}

  void main() {
    vec2 id = aCell;
    vec2 uv = (id + 0.5) / max(uCells, vec2(1.0));
    float level = tileLevel(id, uv);
    float wellTile = uSoft < 0.5 ? ledeWell(uv, id) : 0.0;
    level *= mix(1.0, 0.06, wellTile);

    float hole = 0.0;
    vec2 holeDir = vec2(0.0);
    if (uSoft < 0.5 && uMotion > 0.5 && uPointerOn > 0.5) {
      vec2 delta = uv - uPointer;
      float dist = length(delta);
      float reach = 0.07;
      if (dist < reach) {
        hole = 1.0 - dist / reach;
        holeDir = delta / max(dist, 1e-5);
      }
    }

    float alive = 1.0;
    if (wellTile > 0.88) alive = 0.0;
    if (uSoft > 0.5 && softKeep(id, uv) < 0.5) alive = 0.0;

    // Tall enough that even dark tiles keep a visible lip under a slight tilt.
    float height = mix(0.46, 1.08, pow(level, 0.75)) * alive;
    height *= mix(1.0, 0.06, smoothstep(0.42, 0.86, hole));
    float span = mix(0.84, 0.90, smoothstep(0.2, 0.95, level));
    span *= mix(1.0, 0.12, smoothstep(0.45, 0.82, hole));

    if (alive < 0.5 || height < 0.03 || span < 0.08) {
      vAlive = 0.0;
      vNormal = vec3(0.0, 1.0, 0.0);
      vAlbedo = vec3(0.0);
      vTopUv = vec2(0.0);
      vLevel = 0.0;
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
      return;
    }

    vec3 p = position;
    p.x *= span;
    p.z *= span;
    p.y = (position.y + 0.5) * height;

    p.x += id.x + 0.5 - uCells.x * 0.5;
    p.z += id.y + 0.5 - uCells.y * 0.5;
    p.x += holeDir.x * hole * 0.45;
    p.z += holeDir.y * hole * 0.45;

    vec3 nrm = normal;
    nrm.x /= max(span, 1e-4);
    nrm.z /= max(span, 1e-4);
    nrm.y /= max(height, 1e-4);
    vNormal = normalize(nrm);
    vAlbedo = uSoft > 0.5 ? rampSoft(level) : rampField(level);
    vTopUv = position.xz + 0.5;
    vAlive = 1.0;
    vLevel = level;

    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }
`

const fragmentShader = /* glsl */ `
  precision highp float;

  varying vec3 vNormal;
  varying vec3 vAlbedo;
  varying vec2 vTopUv;
  varying float vAlive;
  varying float vLevel;

  float roundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
  }

  void main() {
    if (vAlive < 0.5) discard;

    vec3 N = normalize(vNormal);
    vec3 L = normalize(vec3(-0.55, 0.82, 0.42));
    float ndl = clamp(dot(N, L), 0.0, 1.0);
    vec3 color = vAlbedo * mix(0.48, 1.14, ndl);

    float isTop = smoothstep(0.45, 0.75, N.y);
    float isSide = 1.0 - isTop;
    // Real side faces read darker and a little cooler so the block has mass.
    color *= mix(1.0, mix(0.22, 0.55, ndl), isSide);
    color = mix(color, color * vec3(0.72, 0.86, 0.80), isSide * 0.7);
    color *= mix(1.0, 0.84, isSide * (1.0 - vLevel * 0.2));

    if (isTop > 0.5) {
      vec2 q = vTopUv * 2.0 - 1.0;
      float inset = roundedBox(q, vec2(0.58), 0.16);
      float rim = 1.0 - smoothstep(-0.04, 0.10, inset);
      // Inset square on the top face, like the official blocks, not a painted bevel.
      color *= mix(0.80, 1.0, rim);
      color += vAlbedo * pow(clamp(1.0 - abs(inset + 0.01) / 0.08, 0.0, 1.0), 2.0) * 0.10;
      vec2 hl = vTopUv - vec2(0.28, 0.68);
      color += vec3(0.10, 0.12, 0.07) * pow(max(0.0, 1.0 - length(hl) * 2.2), 3.0) * vLevel * 0.8;
    }

    gl_FragColor = vec4(color, 1.0);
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
    renderer.setClearColor(soft ? 0xf3efe6 : 0x0c120e, 1)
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
    const camera = new THREE.OrthographicCamera(-20, 20, 20, -20, 0.1, 200)
    // Grid stays in XZ. A small camera offset (not a rolled rig) shows the
    // right and bottom sides while keeping the well and crest horizontal.
    const rig = new THREE.Group()
    scene.add(rig)

    const floorMat = new THREE.ShaderMaterial({
      uniforms: {
        uCells: uniforms.uCells,
        uSoft: uniforms.uSoft,
        uPointer: uniforms.uPointer,
        uPointerOn: uniforms.uPointerOn,
        uMotion: uniforms.uMotion,
      },
      vertexShader: `
        varying vec2 vXZ;
        void main() {
          vec4 world = modelMatrix * vec4(position, 1.0);
          vXZ = world.xz;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        precision highp float;
        varying vec2 vXZ;
        uniform vec2 uCells;
        uniform float uSoft;
        uniform vec2 uPointer;
        uniform float uPointerOn;
        uniform float uMotion;
        float hash(vec2 p) {
          return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
        }
        float roundedBox(vec2 p, vec2 b, float r) {
          vec2 q = abs(p) - b + r;
          return min(max(q.x, q.y), 0.0) + length(max(q, 0.0)) - r;
        }
        float ledeWell(vec2 uv, vec2 id) {
          vec2 pt = uv - vec2(0.50, 0.228);
          float d = roundedBox(pt, vec2(0.72, 0.248), 0.022);
          d += (hash(vec2(id.x, 11.0)) - 0.5) * 0.005;
          return 1.0 - smoothstep(-0.003, 0.010, d);
        }
        void main() {
          vec2 cells = max(uCells, vec2(1.0));
          vec2 uv = (vXZ + cells * 0.5) / cells;
          vec3 cream = vec3(0.953, 0.937, 0.902);
          vec3 gutter = uSoft > 0.5 ? cream : vec3(0.62, 0.64, 0.58);
          vec3 wellCol = vec3(0.047, 0.071, 0.055);
          float well = 0.0;
          if (uSoft < 0.5) {
            vec2 id = floor(uv * cells);
            well = ledeWell(uv, id);
          }
          vec3 base = mix(gutter, wellCol, well);
          if (uSoft < 0.5 && uMotion > 0.5 && uPointerOn > 0.5) {
            float dist = length(uv - uPointer);
            float hole = dist < 0.07 ? 1.0 - dist / 0.07 : 0.0;
            base = mix(base, wellCol, smoothstep(0.0, 0.7, hole));
          }
          gl_FragColor = vec4(base, 1.0);
        }
      `,
      toneMapped: false,
    })
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), floorMat)
    floor.rotation.x = -Math.PI / 2
    floor.position.y = -0.02
    rig.add(floor)

    const material = new THREE.ShaderMaterial({
      uniforms,
      vertexShader,
      fragmentShader,
      toneMapped: false,
    })

    let mesh: THREE.InstancedMesh | null = null
    let geometry: THREE.BufferGeometry | null = null

    const layoutCamera = (viewCols: number, viewRows: number) => {
      const dist = Math.max(viewCols, viewRows) * 2.4
      // Look from slightly left and toward the top of the field.
      camera.position.set(-dist * Math.tan(0.15), dist, dist * Math.tan(0.19))
      camera.up.set(0, 0, 1)
      camera.lookAt(0, 0, 0)
      // Underscan a hair so padded tiles fill the pane after the tilt.
      const over = 0.99
      camera.left = -(viewCols / 2) * over
      camera.right = (viewCols / 2) * over
      camera.top = (viewRows / 2) * over
      camera.bottom = -(viewRows / 2) * over
      camera.near = 0.1
      camera.far = dist * 4
      camera.updateProjectionMatrix()
      floor.scale.set(viewCols * 2.2, viewRows * 2.2, 1)
    }

    const PAD = 8
    const rebuild = (viewCols: number, viewRows: number) => {
      const cols = viewCols + PAD * 2
      const rows = viewRows + PAD * 2
      const count = cols * rows
      if (mesh) {
        rig.remove(mesh)
        mesh.dispose()
        geometry?.dispose()
        mesh = null
        geometry = null
      }
      geometry = new RoundedBoxGeometry(1, 1, 1, 2, 0.16)
      const cells = new Float32Array(count * 2)
      for (let i = 0; i < count; i++) {
        cells[i * 2] = (i % cols) - PAD
        cells[i * 2 + 1] = Math.floor(i / cols) - PAD
      }
      geometry.setAttribute("aCell", new THREE.InstancedBufferAttribute(cells, 2))
      mesh = new THREE.InstancedMesh(geometry, material, count)
      mesh.frustumCulled = false
      const identity = new THREE.Matrix4()
      for (let i = 0; i < count; i++) mesh.setMatrixAt(i, identity)
      mesh.instanceMatrix.needsUpdate = true
      rig.add(mesh)
      uniforms.uCells.value.set(viewCols, viewRows)
      layoutCamera(viewCols, viewRows)
    }

    const setSize = () => {
      const width = Math.max(1, root.clientWidth)
      const height = Math.max(1, root.clientHeight)
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      renderer.setPixelRatio(ratio)
      renderer.setSize(width, height, false)
      const cols = Math.max(16, Math.round(width / PITCH))
      const rows = Math.max(10, Math.round(height / PITCH))
      const cur = uniforms.uCells.value
      if (!mesh || cur.x !== cols || cur.y !== rows) rebuild(cols, rows)
      else layoutCamera(cols, rows)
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
      if (mesh) {
        rig.remove(mesh)
        mesh.dispose()
      }
      geometry?.dispose()
      material.dispose()
      floor.geometry.dispose()
      floorMat.dispose()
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
