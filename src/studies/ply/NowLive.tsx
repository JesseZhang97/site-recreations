import { useEffect, useRef } from "react"
import nowSrc from "./assets/now.jpg"
import maskSrc from "./assets/now-mask.png"

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG = `
precision highp float;
uniform sampler2D uTex;
uniform sampler2D uMask;
uniform vec2 uRes;
uniform float uTime;

vec2 coverUv(vec2 frag) {
  float boxAspect = uRes.x / max(uRes.y, 1.0);
  float texAspect = 1600.0 / 900.0;
  if (boxAspect > texAspect) {
    float h = texAspect / boxAspect;
    float y0 = (1.0 - h) * 0.48;
    return vec2(frag.x, y0 + frag.y * h);
  }
  float w = boxAspect / texAspect;
  float x0 = (1.0 - w) * 0.5;
  return vec2(x0 + frag.x * w, frag.y);
}

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
    f.y
  );
}

float fbm(vec2 p) {
  return noise(p) + 0.5 * noise(p * 2.03) + 0.25 * noise(p * 4.11);
}

vec3 lumaOf(vec3 c) {
  return vec3(dot(c, vec3(0.2126, 0.7152, 0.0722)));
}

vec3 rotateChroma(vec3 color, float angle) {
  float y = dot(color, vec3(0.299, 0.587, 0.114));
  float i = dot(color, vec3(0.596, -0.274, -0.322));
  float q = dot(color, vec3(0.211, -0.523, 0.312));
  float ca = cos(angle);
  float sa = sin(angle);
  float ri = i * ca - q * sa;
  float rq = i * sa + q * ca;
  return vec3(
    y + 0.956 * ri + 0.621 * rq,
    y - 0.272 * ri - 0.647 * rq,
    y - 1.107 * ri + 1.704 * rq
  );
}

float shafts(vec2 uv, float t) {
  vec2 origin = vec2(-0.08, -0.22);
  vec2 rel = uv - origin;
  float ang = atan(rel.x, rel.y);
  float dist = length(rel);
  float fall = smoothstep(1.35, 0.12, dist);
  float sum = 0.0;
  for (int n = 0; n < 6; n += 1) {
    float center = 0.18 + 0.11 * float(n);
    float wobble = 0.018 * sin(t * 0.23 + float(n) * 1.7);
    float shaft = pow(max(0.0, cos((ang - center - wobble) * 18.0)), 28.0);
    sum += shaft * (0.72 + 0.28 * sin(t * 0.31 + float(n) * 0.9));
  }
  return sum * fall;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x / uRes.x, 1.0 - gl_FragCoord.y / uRes.y);
  vec2 uv = coverUv(frag);
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    gl_FragColor = vec4(0.78, 0.88, 0.96, 1.0);
    return;
  }

  float t = uTime;
  vec2 light = normalize(vec2(0.62, 0.78));
  vec4 pack = texture2D(uMask, uv);
  float body = smoothstep(0.18, 0.7, pack.r);
  float highlight = smoothstep(0.12, 0.78, pack.g);

  float n1 = fbm(uv * 3.2 + vec2(t * 0.04, -t * 0.028));
  float n2 = fbm(uv * 5.6 + vec2(-t * 0.05, t * 0.033));

  vec3 base = texture2D(uTex, uv).rgb;
  vec3 live = base;

  float irid = 0.28 * sin(t * 0.36) + 0.12 * sin(t * 0.15 + uv.x * 2.1);
  live = mix(live, rotateChroma(live, irid), body * 0.7);

  float crawl = sin(dot(uv, light) * 14.0 - t * 0.55);
  float gate = smoothstep(0.08, 0.82, crawl);
  vec2 hiShift = light * 0.006 * crawl * highlight;
  vec3 slid = texture2D(uTex, uv - hiShift).rgb;
  live = mix(live, slid, highlight * (0.18 + 0.4 * gate));
  live += highlight * gate * vec3(0.04, 0.05, 0.06);

  float caustic = (n1 * 0.6 + n2 * 0.4 - 0.5);
  live += body * caustic * vec3(0.028, 0.034, 0.042);

  float spark = step(0.994, hash(floor(uv * 150.0) + floor(t * 1.4)));
  spark *= step(0.62, highlight);
  live += spark * 0.11 * vec3(0.9, 0.95, 1.0);

  float sky = 1.0 - smoothstep(0.12, 0.62, pack.r);
  vec2 rayDir = normalize(vec2(0.42, 0.91));
  float drift = 0.0045 * sin(t * 0.22);
  vec3 skyShift = texture2D(uTex, uv + rayDir * drift).rgb;
  live = mix(live, skyShift, sky * 0.35);
  float beam = shafts(uv, t);
  live += sky * beam * vec3(0.04, 0.045, 0.055) * (0.8 + 0.2 * sin(t * 0.18));

  live = mix(base, live, 0.88);
  gl_FragColor = vec4(clamp(live, 0.0, 1.0), 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, src)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

function loadTexture(gl: WebGLRenderingContext, url: string) {
  return new Promise<WebGLTexture>((resolve, reject) => {
    const image = new Image()
    image.decoding = "async"
    image.onload = () => {
      const texture = gl.createTexture()
      if (!texture) {
        reject(new Error("texture"))
        return
      }
      gl.bindTexture(gl.TEXTURE_2D, texture)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image)
      resolve(texture)
    }
    image.onerror = () => reject(new Error(url))
    image.src = url
  })
}

type NowHeroProps = {
  onReady?: () => void
}

export function NowHero({ onReady }: NowHeroProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    if (reduced) return

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
      powerPreference: "high-performance",
    })
    if (!gl) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return
    const program = gl.createProgram()
    if (!program) return
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.bindAttribLocation(program, 0, "aPos")
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return
    gl.useProgram(program)

    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)

    const uTex = gl.getUniformLocation(program, "uTex")
    const uMask = gl.getUniformLocation(program, "uMask")
    const uRes = gl.getUniformLocation(program, "uRes")
    const uTime = gl.getUniformLocation(program, "uTime")
    gl.uniform1i(uTex, 0)
    gl.uniform1i(uMask, 1)

    let texMain: WebGLTexture | null = null
    let texMask: WebGLTexture | null = null
    let raf = 0
    let running = true
    let visible = true
    let start = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = Math.max(1, Math.round(wrap.clientWidth * dpr))
      const h = Math.max(1, Math.round(wrap.clientHeight * dpr))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
    }

    const frame = (now: number) => {
      if (!running) return
      if (!visible || document.hidden) {
        raf = window.requestAnimationFrame(frame)
        return
      }
      if (!start) start = now
      gl.uniform1f(uTime, (now - start) / 1000)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      raf = window.requestAnimationFrame(frame)
    }

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting
      },
      { rootMargin: "40px" },
    )
    io.observe(wrap)
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    let cancelled = false
    Promise.all([loadTexture(gl, nowSrc), loadTexture(gl, maskSrc)])
      .then(([main, mask]) => {
        if (cancelled) {
          gl.deleteTexture(main)
          gl.deleteTexture(mask)
          return
        }
        texMain = main
        texMask = mask
        gl.activeTexture(gl.TEXTURE0)
        gl.bindTexture(gl.TEXTURE_2D, main)
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, mask)
        resize()
        wrap.classList.add("is-live")
        start = 0
        raf = window.requestAnimationFrame(frame)
      })
      .catch(() => {})

    return () => {
      cancelled = true
      running = false
      window.cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      wrap.classList.remove("is-live")
      if (texMain) gl.deleteTexture(texMain)
      if (texMask) gl.deleteTexture(texMask)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
      gl.deleteShader(vs)
      gl.deleteShader(fs)
    }
  }, [])

  return (
    <div ref={wrapRef} className="ply-hero-img">
      <img src={nowSrc} alt="" onLoad={() => onReady?.()} />
      <canvas ref={canvasRef} aria-hidden="true" />
    </div>
  )
}
