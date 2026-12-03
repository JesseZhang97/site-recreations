/* AERIS Sky Homes — infinity zoom. Official prompt implementation. */
(() => {
  "use strict";

  const PICTURES = window.AERIS_PICTURES;
  const N = PICTURES.length;
  const QUALITY = { 512: 72, 1024: 80, 2048: 78, 4096: 74 };
  const DRIFT = 0.085;
  const MAX_SPEED = 3.2;
  const START_T = 4.1;
  const SHARP_PAUSE = 1.4;

  const CHAPTERS = [
    { from: 0, to: 16, label: "01 · The Tower", lines: ["Fall Into", "the Sky"] },
    { from: 17, to: 20, label: "02 · The Hills", lines: ["Follow", "the Light"] },
    { from: 21, to: 27, label: "03 · The Villa", lines: ["Every Door", "Stands Open"] },
    { from: 28, to: 32, label: "04 · The Shore", lines: ["Arrive at", "the Water"] },
  ];

  const canvas = document.getElementById("zoom");
  const loaderEl = document.getElementById("loader");
  const loaderFill = document.getElementById("loader-fill");
  const loaderError = document.getElementById("loader-error");

  const state = {
    T: START_T,
    speed: DRIFT,
    driftSign: 1,
    paused: false,
    ready: false,
    loadError: null,
    lastPush: 0,
    reducedMotion: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    dragging: false,
    lastY: 0,
    hinted: false,
    dpr: 1,
    isPhone: /Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent),
    lastTs: 0,
    hz: 60,
    frameDt: 1 / 60,
  };

  function wrapIndex(i) {
    return ((i % N) + N) % N;
  }

  function pictureUrl(pic, size) {
    const q = QUALITY[size];
    return pic.url4096.replace(/w=4096&q=74/, `w=${size}&q=${q}`);
  }

  function chapterFor(index) {
    for (const ch of CHAPTERS) {
      if (index >= ch.from && index <= ch.to) return ch;
    }
    return CHAPTERS[0];
  }

  function easeSmooth(t) {
    t = Math.min(1, Math.max(0, t));
    return t * t * (3 - 2 * t);
  }

  function heightAt(T) {
    const k = Math.floor(T);
    const f = T - k;
    const a = PICTURES[wrapIndex(k)].height;
    const b = PICTURES[wrapIndex(k + 1)].height;
    return a + (b - a) * easeSmooth(f);
  }

  function coverSize(vw, vh, f) {
    return Math.max(vw, vh) * Math.pow(2, f);
  }

  function squareOnScreen(side, vw, vh) {
    const hw = side / 2;
    const w = Math.max(0, Math.min(vw / 2, hw) - Math.max(-vw / 2, -hw));
    const h = Math.max(0, Math.min(vh / 2, hw) - Math.max(-vh / 2, -hw));
    return w * h;
  }

  /** Index of the picture that currently fills most of the screen. */
  function dominantIndex(T, vw, vh) {
    const k = Math.floor(T);
    const f = T - k;
    const S = coverSize(vw, vh, f);
    const a0 = squareOnScreen(S, vw, vh);
    const a1 = squareOnScreen(S / 2, vw, vh);
    const a2 = squareOnScreen(S / 4, vw, vh);
    const vis = [a0 - a1, a1 - a2, a2];
    let best = 0;
    if (vis[1] > vis[best]) best = 1;
    if (vis[2] > vis[best]) best = 2;
    return wrapIndex(k + best);
  }

  function capDpr(cssW, cssH) {
    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    while (dpr > 0.26 && cssW * cssH * dpr * dpr > 9.5e6) {
      dpr -= 0.25;
    }
    return Math.max(0.25, dpr);
  }

  function sharpTargetSize() {
    const deviceW = canvas.clientWidth * state.dpr;
    if (!state.isPhone && deviceW > 1100) return 4096;
    if (deviceW > 560) return 2048;
    return 1024;
  }

  /* ------------------------------------------------------------------ */
  /* Image loading                                                       */
  /* ------------------------------------------------------------------ */

  const images = {
    512: new Array(N).fill(null),
    1024: new Array(N).fill(null),
    2048: new Array(N).fill(null),
    4096: new Array(N).fill(null),
  };
  const inflight = new Map();
  const failed = new Map();

  function isAbort(err) {
    return err && (err.name === "AbortError" || err.aborted);
  }

  function loadImage(url, signal) {
    if (!signal && inflight.has(url)) return inflight.get(url);
    const p = (async () => {
      const res = await fetch(url, {
        mode: "cors",
        credentials: "omit",
        cache: "force-cache",
        signal,
      });
      if (!res.ok) throw new Error("Failed to load " + url + " (HTTP " + res.status + ")");
      const blob = await res.blob();
      if (signal && signal.aborted) {
        const err = new Error("aborted");
        err.name = "AbortError";
        throw err;
      }
      return await createImageBitmap(blob);
    })();
    if (!signal) {
      const wrapped = p.finally(() => inflight.delete(url));
      inflight.set(url, wrapped);
      return wrapped;
    }
    return p;
  }

  async function ensureImage(index, size, signal) {
    if (images[size][index]) return images[size][index];
    const key = index + ":" + size;
    if (failed.has(key)) throw failed.get(key);
    const url = pictureUrl(PICTURES[index], size);
    try {
      const img = await loadImage(url, signal);
      images[size][index] = img;
      return img;
    } catch (err) {
      if (isAbort(err)) throw err;
      failed.set(key, err);
      throw err;
    }
  }

  /* ------------------------------------------------------------------ */
  /* WebGL renderer                                                      */
  /* ------------------------------------------------------------------ */

  const VERT = `#version 300 es
  precision highp float;
  const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
  void main() {
    gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
  }`;

  const FRAG = `#version 300 es
  precision highp float;

  uniform vec2 uRes;
  uniform float uSizeK;
  uniform float uEdgeClose;
  uniform float uTime;
  uniform float uReduceMotion;

  uniform sampler2D uTex0a;
  uniform sampler2D uTex0b;
  uniform sampler2D uTex1a;
  uniform sampler2D uTex1b;
  uniform sampler2D uTex2a;
  uniform sampler2D uTex2b;

  uniform float uFade0;
  uniform float uFade1;
  uniform float uFade2;
  uniform float uLod0a;
  uniform float uLod0b;
  uniform float uLod1a;
  uniform float uLod1b;
  uniform float uLod2a;
  uniform float uLod2b;
  uniform float uTex0aSize;
  uniform float uTex0bSize;
  uniform float uTex1aSize;
  uniform float uTex1bSize;
  uniform float uTex2aSize;
  uniform float uTex2bSize;

  uniform vec3 uWaterTop;
  uniform vec3 uWaterHW;
  uniform vec3 uWaterWiden;

  out vec4 fragColor;

  float smoother(float t) {
    t = clamp(t, 0.0, 1.0);
    return t * t * (3.0 - 2.0 * t);
  }

  vec2 waterUv(vec2 uv, int layer, float sizePx, out float glint) {
    glint = 0.0;
    if (uReduceMotion > 0.5) return uv;
    float top = uWaterTop[layer];
    if (top < 0.0 || uv.y < top) return uv;
    float span = max(1.0 - top, 0.0001);
    float hw = uWaterHW[layer] + uWaterWiden[layer] * ((uv.y - top) / span);
    if (abs(uv.x - 0.5) > hw) return uv;
    float cheb = max(abs(uv.x - 0.5), abs(uv.y - 0.5));
    float ring = smoother((cheb - 0.25) / 0.03) * (1.0 - smoother((cheb - 0.47) / 0.03));
    if (ring <= 0.0) return uv;
    /* Horizontal ripples stay about one screen pixel, as specified (a
       fraction of a pixel to ~1 px), with a faint travelling glint. Slightly
       thicker than a still can show, without substituting a new water image. */
    float wave = sin(uv.y * 172.0 + uTime * 0.70) * 0.60
               + sin(uv.y * 294.0 - uTime * 1.05 + 1.3) * 0.40;
    float px = 1.0 / max(sizePx, 1.0);
    uv.x += wave * ring * 1.15 * px;
    glint = ring * smoother(wave * 0.5 + 0.5) * 0.13;
    return uv;
  }

  vec3 firm(sampler2D tex, vec2 uv, float lod, float texSize, float sizePx, vec3 color) {
    float pixelsPerTexel = sizePx / max(texSize, 1.0);
    float strength = clamp((pixelsPerTexel - 0.7) / 2.4, 0.0, 1.0) * 1.4;
    if (strength <= 0.0) return color;
    float d = exp2(lod) / texSize;
    vec3 l = textureLod(tex, uv + vec2(-d, 0.0), lod).rgb;
    vec3 r = textureLod(tex, uv + vec2( d, 0.0), lod).rgb;
    vec3 u = textureLod(tex, uv + vec2(0.0,  d), lod).rgb;
    vec3 dn = textureLod(tex, uv + vec2(0.0, -d), lod).rgb;
    vec3 avg = (l + r + u + dn) * 0.25;
    vec3 sharpened = color + strength * (color - avg);
    vec3 lo = min(min(l, r), min(u, dn));
    vec3 hi = max(max(l, r), max(u, dn));
    return clamp(sharpened, lo, hi);
  }

  vec4 sampleLayer(sampler2D tex, vec2 uv, float lod, float texSize, float sizePx, float glint) {
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) return vec4(0.0);
    vec4 c = textureLod(tex, uv, lod);
    c.rgb = firm(tex, uv, lod, texSize, sizePx, c.rgb);
    c.rgb += vec3(glint);
    return c;
  }

  vec4 layerColor(int layer, vec2 pos, float sizePx,
                  sampler2D a, sampler2D b, float fade,
                  float lodA, float lodB, float szA, float szB) {
    float glint = 0.0;
    vec2 uv = vec2(pos.x / sizePx + 0.5, 0.5 - pos.y / sizePx);
    uv = waterUv(uv, layer, sizePx, glint);
    vec4 ca = sampleLayer(a, uv, lodA, szA, sizePx, glint);
    if (fade <= 0.001) return ca;
    vec4 cb = sampleLayer(b, uv, lodB, szB, sizePx, glint);
    return mix(ca, cb, fade);
  }

  float softAlpha(float cheb, float halfSide, float edge) {
    if (halfSide <= 0.0) return 0.0;
    if (edge < 0.5) return cheb < halfSide ? 1.0 : 0.0;
    return 1.0 - smoother((cheb - (halfSide - edge)) / edge);
  }

  void main() {
    vec2 pos = gl_FragCoord.xy - 0.5 * uRes;
    float cheb = max(abs(pos.x), abs(pos.y));
    float S = uSizeK;
    float a2 = softAlpha(cheb, S * 0.125, 0.03 * (S * 0.25));
    float edge1 = 0.03 * (S * 0.5) * (1.0 - uEdgeClose);
    float a1 = softAlpha(cheb, S * 0.25, edge1);

    vec4 col = layerColor(0, pos, S, uTex0a, uTex0b, uFade0, uLod0a, uLod0b, uTex0aSize, uTex0bSize);
    if (a1 > 0.0) {
      vec4 c1 = layerColor(1, pos, S * 0.5, uTex1a, uTex1b, uFade1, uLod1a, uLod1b, uTex1aSize, uTex1bSize);
      col = mix(col, c1, a1);
    }
    if (a2 > 0.0) {
      vec4 c2 = layerColor(2, pos, S * 0.25, uTex2a, uTex2b, uFade2, uLod2a, uLod2b, uTex2aSize, uTex2bSize);
      col = mix(col, c2, a2);
    }
    fragColor = col;
  }`;

  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  });

  if (!gl) {
    fail("WebGL 2 is required for this page.");
    return;
  }

  function compile(type, src) {
    const sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      const info = gl.getShaderInfoLog(sh);
      gl.deleteShader(sh);
      throw new Error("Shader compile failed: " + info);
    }
    return sh;
  }

  const program = (() => {
    const p = gl.createProgram();
    gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, compile(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
      throw new Error("Program link failed: " + gl.getProgramInfoLog(p));
    }
    return p;
  })();
  gl.useProgram(program);
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);

  const uni = {};
  const UNI_NAMES = [
    "uRes", "uSizeK", "uEdgeClose", "uTime", "uReduceMotion",
    "uTex0a", "uTex0b", "uTex1a", "uTex1b", "uTex2a", "uTex2b",
    "uFade0", "uFade1", "uFade2",
    "uLod0a", "uLod0b", "uLod1a", "uLod1b", "uLod2a", "uLod2b",
    "uTex0aSize", "uTex0bSize", "uTex1aSize", "uTex1bSize", "uTex2aSize", "uTex2bSize",
    "uWaterTop", "uWaterHW", "uWaterWiden",
  ];
  for (const name of UNI_NAMES) uni[name] = gl.getUniformLocation(program, name);

  gl.uniform1i(uni.uTex0a, 0);
  gl.uniform1i(uni.uTex0b, 1);
  gl.uniform1i(uni.uTex1a, 2);
  gl.uniform1i(uni.uTex1b, 3);
  gl.uniform1i(uni.uTex2a, 4);
  gl.uniform1i(uni.uTex2b, 5);

  /* Placeholder 1x1 so unbound slots never sample nothing. */
  const placeholder = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, placeholder);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([13, 20, 32, 255]));

  /* GPU textures keyed by "index:size". */
  const gpuTex = new Map();
  const uploads = []; // active strip uploads
  const tex4096Pool = [];
  const TEX4096_POOL = 5;
  let mipMode = "four-band";

  /* Downsample helper: build mip 1 in four horizontal bands, then the rest in one frame.
     Renders into a scratch texture so we never sample a texture while it is an FBO attachment. */
  const mipBuilder = (() => {
    const MIP_VERT = `#version 300 es
      precision highp float;
      const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
      void main() {
        gl_Position = vec4(POS[gl_VertexID], 0.0, 1.0);
      }`;
    const MIP_FRAG = `#version 300 es
      precision highp float;
      uniform sampler2D uTex;
      uniform int uParentLevel;
      out vec4 fragColor;
      void main() {
        ivec2 dst = ivec2(gl_FragCoord.xy);
        ivec2 src = dst * 2;
        int L = uParentLevel;
        vec3 c = (
          texelFetch(uTex, src + ivec2(0, 0), L).rgb +
          texelFetch(uTex, src + ivec2(1, 0), L).rgb +
          texelFetch(uTex, src + ivec2(0, 1), L).rgb +
          texelFetch(uTex, src + ivec2(1, 1), L).rgb
        ) * 0.25;
        fragColor = vec4(c, 1.0);
      }`;
    let prog = null;
    let uTex = null;
    let uParentLevel = null;
    let scratch = null;
    let fbo = null;
    let scratchSize = 0;
    try {
      prog = gl.createProgram();
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, MIP_VERT));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, MIP_FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(prog) || "mip link failed");
      }
      uTex = gl.getUniformLocation(prog, "uTex");
      uParentLevel = gl.getUniformLocation(prog, "uParentLevel");
      fbo = gl.createFramebuffer();
      scratchSize = 2048;
      scratch = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, scratch);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, scratchSize, scratchSize);
    } catch (err) {
      console.warn("Four-band mip builder unavailable, falling back to generateMipmap:", err);
      mipMode = "generateMipmap";
      return { ok: false };
    }

    function restore() {
      gl.disable(gl.SCISSOR_TEST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(program);
      gl.bindVertexArray(vao);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.activeTexture(gl.TEXTURE0);
    }

    function downsampleToScratch(srcTex, parentLevel, destSize, bandY, bandH) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scratch, 0);
      if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
        return false;
      }
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, srcTex);
      gl.uniform1i(uTex, 0);
      gl.uniform1i(uParentLevel, parentLevel);
      gl.viewport(0, 0, destSize, destSize);
      if (bandH < destSize) {
        gl.enable(gl.SCISSOR_TEST);
        gl.scissor(0, bandY, destSize, bandH);
      } else {
        gl.disable(gl.SCISSOR_TEST);
      }
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    }

    function copyScratchTo(destTex, level, destSize) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, scratch, 0);
      gl.bindTexture(gl.TEXTURE_2D, destTex);
      gl.copyTexSubImage2D(gl.TEXTURE_2D, level, 0, 0, 0, 0, destSize, destSize);
    }

    function bandMip1(slot, size, phase /* 1..4 */) {
      const destSize = size >> 1;
      const bandH = destSize >> 2;
      const band = phase - 1;
      if (!downsampleToScratch(slot.tex, 0, destSize, band * bandH, bandH)) return false;
      if (phase === 4) copyScratchTo(slot.tex, 1, destSize);
      restore();
      return true;
    }

    function restMips(slot, size) {
      const levels = mipCount(size);
      let parentSize = size >> 1;
      for (let level = 2; level < levels; level++) {
        const destSize = Math.max(1, parentSize >> 1);
        if (!downsampleToScratch(slot.tex, level - 1, destSize, 0, destSize)) return false;
        copyScratchTo(slot.tex, level, destSize);
        parentSize = destSize;
      }
      restore();
      return true;
    }

    return { ok: true, bandMip1, restMips };
  })();

  function mipCount(size) {
    return Math.log2(size) + 1;
  }

  function makeTexture(size) {
    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    try {
      gl.texStorage2D(gl.TEXTURE_2D, mipCount(size), gl.RGBA8, size, size);
    } catch (err) {
      gl.deleteTexture(tex);
      return null;
    }
    return tex;
  }

  function alloc4096() {
    const free = tex4096Pool.find((s) => !s.inUse);
    return free || null;
  }

  function release4096(slot, reasonKeepPool) {
    if (!slot) return;
    slot.inUse = false;
    slot.picture = -1;
    slot.complete = false;
    slot.uploading = false;
    if (!reasonKeepPool) {
      /* stay in the pool; never delete 4096 textures */
    }
  }

  function initSharpPool() {
    for (let i = 0; i < TEX4096_POOL; i++) {
      const tex = makeTexture(4096);
      if (!tex) break;
      tex4096Pool.push({
        tex,
        size: 4096,
        inUse: false,
        picture: -1,
        complete: false,
        uploading: false,
      });
    }
  }

  const stripCanvas = document.createElement("canvas");
  const stripCtx = stripCanvas.getContext("2d", { willReadFrequently: true });

  function beginUpload(index, size, img) {
    const key = index + ":" + size;
    if (gpuTex.has(key) && gpuTex.get(key).complete) return gpuTex.get(key);
    if (uploads.some((u) => u.key === key)) return gpuTex.get(key);

    let slot;
    if (size === 4096) {
      /* Reuse an existing complete/incomplete slot for this picture, or a free pool tex.
         If this picture already has a slot in the pool, don't start over. */
      slot = tex4096Pool.find((s) => s.picture === index);
      if (slot && (slot.complete || slot.uploading)) {
        gpuTex.set(key, slot);
        return slot;
      }
      if (!slot) slot = alloc4096();
      if (!slot) return null;
      slot.inUse = true;
      slot.picture = index;
      slot.complete = false;
      slot.uploading = true;
      slot.size = 4096;
    } else {
      if (gpuTex.has(key) && gpuTex.get(key).uploading) return gpuTex.get(key);
      const tex = makeTexture(size);
      if (!tex) return null;
      slot = {
        tex,
        size,
        inUse: true,
        picture: index,
        complete: false,
        uploading: true,
        disposable: true,
      };
    }

    gpuTex.set(key, slot);
    const rowsPer = size >= 4096 ? 128 : size >= 2048 ? 256 : size;
    uploads.push({
      key,
      slot,
      img,
      size,
      index,
      y: 0,
      rowsPer,
      mipPhase: 0, // 0 upload base, 1–4 half mip bands, 5 rest
    });
    return slot;
  }

  function resetUnpack() {
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.pixelStorei(gl.UNPACK_ROW_LENGTH, 0);
    gl.pixelStorei(gl.UNPACK_SKIP_ROWS, 0);
    gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
  }

  function uploadStripViaCanvas(job, y, h) {
    if (stripCanvas.width !== job.size || stripCanvas.height !== h) {
      stripCanvas.width = job.size;
      stripCanvas.height = h;
    }
    stripCtx.clearRect(0, 0, job.size, h);
    stripCtx.drawImage(job.img, 0, y, job.size, h, 0, 0, job.size, h);
    resetUnpack();
    gl.bindTexture(gl.TEXTURE_2D, job.slot.tex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, job.size, h, gl.RGBA, gl.UNSIGNED_BYTE, stripCanvas);
  }

  /* Probe UNPACK_SKIP_ROWS once. Calling getError() every strip forces a GPU
     sync and can stall the render loop for the rest of a sharp upload. */
  let unpackSkipRowsOk = null;

  function uploadBaseStrip(job, y, h) {
    gl.bindTexture(gl.TEXTURE_2D, job.slot.tex);
    if (unpackSkipRowsOk !== false) {
      resetUnpack();
      gl.pixelStorei(gl.UNPACK_ROW_LENGTH, job.size);
      gl.pixelStorei(gl.UNPACK_SKIP_ROWS, y);
      gl.pixelStorei(gl.UNPACK_SKIP_PIXELS, 0);
      gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, y, job.size, h, gl.RGBA, gl.UNSIGNED_BYTE, job.img);
      if (unpackSkipRowsOk === null) {
        const err = gl.getError();
        if (err) {
          unpackSkipRowsOk = false;
          resetUnpack();
          uploadStripViaCanvas(job, y, h);
        } else {
          unpackSkipRowsOk = true;
        }
      }
    } else {
      uploadStripViaCanvas(job, y, h);
    }
  }

  function uploadPriority(job) {
    const current = wrapIndex(Math.floor(state.T));
    const onScreen = [0, 1, 2].map((d) => wrapIndex(current + d));
    const screenRank = onScreen.indexOf(job.index);
    const small = job.size <= 1024;
    /* Official 1024 versions carry the view until a sharp texture is complete.
       A one-shot 1024 upload must not sit behind a 37-frame 4096 strip job, or
       neighbours stay on 512 for the whole first sharp upload. */
    if (screenRank >= 0 && small) return screenRank;
    if (screenRank >= 0) return 10 + screenRank;
    if (small) return 20 + circularDist(job.index, current);
    return 40 + circularDist(job.index, current);
  }

  function finishUpload(job) {
    job.slot.complete = true;
    job.slot.uploading = false;
    const i = uploads.indexOf(job);
    if (i >= 0) uploads.splice(i, 1);
  }

  function processUploads(twoStrips) {
    if (!uploads.length) return;
    uploads.sort((a, b) => uploadPriority(a) - uploadPriority(b));
    const job = uploads[0];
    const stripsThisFrame = twoStrips ? 2 : 1;

    if (job.mipPhase === 0) {
      gl.bindTexture(gl.TEXTURE_2D, job.slot.tex);
      resetUnpack();
      if (job.size <= 1024 && job.y === 0) {
        /* Small textures: one-shot upload is cheap. */
        gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, job.size, job.size, gl.RGBA, gl.UNSIGNED_BYTE, job.img);
        gl.generateMipmap(gl.TEXTURE_2D);
        resetUnpack();
        finishUpload(job);
        return;
      }
      const n = twoStrips && job.size >= 2048 ? stripsThisFrame : 1;
      for (let s = 0; s < n && job.y < job.size; s++) {
        const h = Math.min(job.rowsPer, job.size - job.y);
        uploadBaseStrip(job, job.y, h);
        job.y += h;
      }
      resetUnpack();
      if (job.y >= job.size) job.mipPhase = 1;
      return;
    }

    if (job.size <= 1024) {
      finishUpload(job);
      return;
    }

    if (job.mipPhase >= 1 && job.mipPhase <= 4) {
      if (mipMode === "four-band" && mipBuilder.ok) {
        const ok = mipBuilder.bandMip1(job.slot, job.size, job.mipPhase);
        if (!ok) {
          mipMode = "generateMipmap";
          gl.bindTexture(gl.TEXTURE_2D, job.slot.tex);
          gl.generateMipmap(gl.TEXTURE_2D);
          finishUpload(job);
          return;
        }
      } else if (job.mipPhase === 1) {
        gl.bindTexture(gl.TEXTURE_2D, job.slot.tex);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
      job.mipPhase += 1;
      return;
    }

    /* Remaining mip levels in one more frame (or already filled by generateMipmap). */
    if (mipMode === "four-band" && mipBuilder.ok) {
      const ok = mipBuilder.restMips(job.slot, job.size);
      if (!ok) {
        mipMode = "generateMipmap";
        gl.bindTexture(gl.TEXTURE_2D, job.slot.tex);
        gl.generateMipmap(gl.TEXTURE_2D);
      }
    }
    finishUpload(job);
  }

  function cancelStaleSharpUploads() {
    for (let i = uploads.length - 1; i >= 0; i--) {
      const job = uploads[i];
      if (job.size < 2048) continue;
      if (stillWantedSharp(job.index, job.size)) continue;
      job.slot.uploading = false;
      job.slot.complete = false;
      if (job.size === 4096) {
        release4096(job.slot);
        gpuTex.delete(job.key);
      } else {
        if (job.slot.tex) gl.deleteTexture(job.slot.tex);
        gpuTex.delete(job.key);
      }
      uploads.splice(i, 1);
    }
  }

  function getCompleteTex(index, size) {
    const slot = gpuTex.get(index + ":" + size);
    return slot && slot.complete ? slot : null;
  }

  function bestComplete(index) {
    return (
      getCompleteTex(index, 4096) ||
      getCompleteTex(index, 2048) ||
      getCompleteTex(index, 1024) ||
      getCompleteTex(index, 512)
    );
  }

  function nextComplete(index, betterThan) {
    const order = [512, 1024, 2048, 4096];
    const min = betterThan || 0;
    let found = null;
    for (const s of order) {
      if (s <= min) continue;
      const slot = getCompleteTex(index, s);
      if (slot) found = slot;
    }
    return found;
  }

  /* Per-layer fade between two resolutions. */
  const layers = [0, 1, 2].map(() => ({
    a: null,
    b: null,
    fade: 1,
    index: -1,
    shownSize: 0,
  }));

  function bindSlot(unit, slot) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, slot && slot.complete ? slot.tex : placeholder);
  }

  function lodFor(slot, sizePx) {
    if (!slot || !slot.complete) return 0;
    return Math.max(0, Math.log2(slot.size / Math.max(sizePx, 1)) - 0.5);
  }

  const waterTopArr = new Float32Array(3);
  const waterHWArr = new Float32Array(3);
  const waterWidenArr = new Float32Array(3);

  function waterUniforms(indices) {
    for (let i = 0; i < 3; i++) {
      const w = PICTURES[indices[i]].water;
      if (w) {
        waterTopArr[i] = w.top;
        waterHWArr[i] = w.hw;
        waterWidenArr[i] = w.widen;
      } else {
        waterTopArr[i] = -1;
      }
    }
    gl.uniform3fv(uni.uWaterTop, waterTopArr);
    gl.uniform3fv(uni.uWaterHW, waterHWArr);
    gl.uniform3fv(uni.uWaterWiden, waterWidenArr);
  }

  let sizedCssW = -1;
  let sizedCssH = -1;
  let sizedDpr = -1;

  function resize() {
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    const dpr = capDpr(cssW, cssH);
    const w = Math.max(1, Math.round(cssW * dpr));
    const h = Math.max(1, Math.round(cssH * dpr));
    if (cssW === sizedCssW && cssH === sizedCssH && dpr === sizedDpr && canvas.width === w && canvas.height === h) {
      return;
    }
    sizedCssW = cssW;
    sizedCssH = cssH;
    sizedDpr = dpr;
    state.dpr = dpr;
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
  }

  function draw(time) {
    resize();
    const w = canvas.width;
    const h = canvas.height;
    const cssW = canvas.clientWidth;
    const cssH = canvas.clientHeight;
    const k = Math.floor(state.T);
    const f = state.T - k;
    const indices = [wrapIndex(k), wrapIndex(k + 1), wrapIndex(k + 2)];
    const S = coverSize(w, h, f);
    const edgeClose = easeSmooth((f - 0.72) / (1 - 0.72));

    function liveSlot(slot, idx) {
      return slot && slot.complete && slot.tex && slot.picture === idx ? slot : null;
    }
    for (let i = 0; i < 3; i++) {
      const L = layers[i];
      const idx = indices[i];
      if (L.index !== idx || !liveSlot(L.a, idx)) {
        L.index = idx;
        L.a = liveSlot(L.a, idx) || bestComplete(idx);
        L.b = liveSlot(L.b, idx);
        L.fade = L.b ? L.fade : 0;
        L.shownSize = L.a ? L.a.size : 0;
      }
      const better = nextComplete(idx, L.shownSize);
      if (better && better.picture === idx && better.size > L.shownSize) {
        if (!L.a) {
          L.a = better;
          L.shownSize = better.size;
          L.fade = 0;
        } else if (!L.b || L.b.size < better.size) {
          L.b = better;
          L.fade = 0;
        }
      }
      if (L.b) {
        const fadeDt = state.frameDt > 0 ? state.frameDt : 1 / Math.max(state.hz, 30);
        L.fade = Math.min(1, L.fade + fadeDt / 0.45);
        if (L.fade >= 1) {
          L.a = L.b;
          L.shownSize = L.b.size;
          L.b = null;
          L.fade = 0;
        }
      }
    }

    gl.viewport(0, 0, w, h);
    gl.clearColor(13 / 255, 20 / 255, 32 / 255, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    bindSlot(0, layers[0].a);
    bindSlot(1, layers[0].b || layers[0].a);
    bindSlot(2, layers[1].a);
    bindSlot(3, layers[1].b || layers[1].a);
    bindSlot(4, layers[2].a);
    bindSlot(5, layers[2].b || layers[2].a);

    const sizesPx = [S, S / 2, S / 4];
    gl.uniform2f(uni.uRes, w, h);
    gl.uniform1f(uni.uSizeK, S);
    gl.uniform1f(uni.uEdgeClose, edgeClose);
    gl.uniform1f(uni.uTime, time * 0.001);
    gl.uniform1f(uni.uReduceMotion, state.reducedMotion ? 1 : 0);
    gl.uniform1f(uni.uFade0, layers[0].b ? layers[0].fade : 0);
    gl.uniform1f(uni.uFade1, layers[1].b ? layers[1].fade : 0);
    gl.uniform1f(uni.uFade2, layers[2].b ? layers[2].fade : 0);

    function setLod(prefix, layer, sizePx) {
      const a = layers[layer].a;
      const b = layers[layer].b || a;
      gl.uniform1f(uni["uLod" + prefix + "a"], lodFor(a, sizePx));
      gl.uniform1f(uni["uLod" + prefix + "b"], lodFor(b, sizePx));
      gl.uniform1f(uni["uTex" + prefix + "aSize"], a && a.size ? a.size : 1);
      gl.uniform1f(uni["uTex" + prefix + "bSize"], b && b.size ? b.size : 1);
    }
    setLod("0", 0, sizesPx[0]);
    setLod("1", 1, sizesPx[1]);
    setLod("2", 2, sizesPx[2]);
    waterUniforms(indices);

    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* ------------------------------------------------------------------ */
  /* LOD scheduler                                                       */
  /* ------------------------------------------------------------------ */

  let midQueue = [];
  let midLoading = false;
  let midController = null;
  let midLoadingIndex = -1;
  const sharpJobs = new Map();
  const cancelled = new Set();

  function circularDist(a, b) {
    const d = Math.abs(a - b) % N;
    return Math.min(d, N - d);
  }

  function aheadBack(from, to, direction) {
    const fwd = (to - from + N) % N;
    const back = (from - to + N) % N;
    if (direction >= 0) return { ahead: fwd, back };
    return { ahead: back, back: fwd };
  }

  function wanted1024(current, direction) {
    const set = new Set();
    for (let a = 0; a <= 9; a++) {
      set.add(wrapIndex(current + a * (direction >= 0 ? 1 : -1)));
    }
    for (let b = 1; b <= 5; b++) {
      set.add(wrapIndex(current - b * (direction >= 0 ? 1 : -1)));
    }
    return set;
  }

  function wantedSharp(current, direction) {
    const dir = direction >= 0 ? 1 : -1;
    return [
      current,
      wrapIndex(current + 1 * dir),
      wrapIndex(current + 2 * dir),
      wrapIndex(current + 3 * dir),
      wrapIndex(current - 1 * dir),
    ];
  }

  function travelDirection() {
    return state.speed === 0 ? state.driftSign : Math.sign(state.speed) || state.driftSign;
  }

  function stillWantedSharp(index, size) {
    if (size !== sharpTargetSize()) return false;
    const cur = wrapIndex(Math.floor(state.T));
    const direction = travelDirection();
    /* Wanted window only (on-screen, three ahead, one behind). A speed above
       1.4 stops *starting* new sharp downloads; it must not abort in-flight
       work that is still in that window. */
    return wantedSharp(cur, direction).includes(index);
  }

  function abortStaleSharp() {
    for (const [key, job] of [...sharpJobs]) {
      if (!stillWantedSharp(job.index, job.size)) {
        try { job.controller.abort(); } catch (_) {}
        sharpJobs.delete(key);
      }
    }
  }

  function scheduleTextures() {
    const current = Math.floor(state.T);
    const cur = wrapIndex(current);
    const direction = travelDirection();
    const want = wanted1024(cur, direction);

    const boundKeys = new Set();
    for (const L of layers) {
      if (L.a && L.a.picture >= 0) boundKeys.add(L.a.picture + ":" + L.a.size);
      if (L.b && L.b.picture >= 0) boundKeys.add(L.b.picture + ":" + L.b.size);
    }

    /* Drop 1024 GPU textures beyond thirteen away. */
    for (const [key, slot] of gpuTex) {
      const [idxStr, sizeStr] = key.split(":");
      const idx = +idxStr;
      const size = +sizeStr;
      if (size !== 1024) continue;
      if (circularDist(idx, cur) > 13) {
        if (slot.uploading) continue;
        if (boundKeys.has(key)) continue;
        if (slot.disposable && slot.tex) {
          gl.deleteTexture(slot.tex);
        }
        gpuTex.delete(key);
      }
    }

    /* Enqueue 1024 loads, nearest first. */
    const needed = [];
    for (const idx of want) {
      if (!images[1024][idx] && !failed.has(idx + ":1024")) needed.push(idx);
      else if (images[1024][idx] && !getCompleteTex(idx, 1024) && !uploads.some((u) => u.key === idx + ":1024")) {
        beginUpload(idx, 1024, images[1024][idx]);
      }
    }
    needed.sort((a, b) => circularDist(a, cur) - circularDist(b, cur));
    midQueue = needed;

    /* Official: 1024 loads run one at a time, nearest first. After a seek the
       in-flight picture may still be in the 9-ahead/5-behind window, but if it
       is not the nearest missing one, drop it and start the nearest. */
    if (midLoading && midLoadingIndex >= 0 && midQueue.length && midQueue[0] !== midLoadingIndex) {
      try { midController && midController.abort(); } catch (_) {}
      midLoading = false;
      midLoadingIndex = -1;
      midController = null;
    }

    if (!midLoading && midQueue.length) {
      const idx = midQueue[0];
      midLoading = true;
      midLoadingIndex = idx;
      midController = new AbortController();
      const ctrl = midController;
      ensureImage(idx, 1024, ctrl.signal)
        .then((img) => {
          if (!want.has(idx) && circularDist(idx, wrapIndex(Math.floor(state.T))) > 13) return;
          beginUpload(idx, 1024, img);
        })
        .catch((err) => {
          if (isAbort(err)) return;
          console.warn(err);
          failed.set(idx + ":1024", err);
        })
        .finally(() => {
          if (midController === ctrl) {
            midLoading = false;
            midLoadingIndex = -1;
            midController = null;
          }
        });
    }

    /* Sharp versions. */
    const sharpSize = sharpTargetSize();
    const keepSharp = sharpSize === 2048 ? 6 : 3;
    const sharpWanted = wantedSharp(cur, direction);
    abortStaleSharp();

    /* Release sharp more than keepSharp away. */
    for (const [key, slot] of [...gpuTex]) {
      const [idxStr, sizeStr] = key.split(":");
      const idx = +idxStr;
      const size = +sizeStr;
      if (size < 2048) continue;
      if (circularDist(idx, cur) > keepSharp) {
        if (slot.uploading) continue;
        if (boundKeys.has(key)) continue;
        if (size === 4096) {
          release4096(slot);
          gpuTex.delete(key);
        } else {
          if (slot.tex) gl.deleteTexture(slot.tex);
          gpuTex.delete(key);
        }
      }
    }

    cancelStaleSharpUploads();

    const fast = Math.abs(state.speed) > SHARP_PAUSE;
    if (!fast) {
      for (const idx of sharpWanted) {
        if (sharpJobs.size >= 3) break;
        const key = idx + ":" + sharpSize;
        if (getCompleteTex(idx, sharpSize) || uploads.some((u) => u.key === key)) continue;
        if (sharpJobs.has(key) || failed.has(key)) continue;
        if (sharpSize === 4096 && !alloc4096() && !tex4096Pool.find((s) => s.picture === idx)) continue;
        const controller = new AbortController();
        sharpJobs.set(key, { controller, index: idx, size: sharpSize });
        ensureImage(idx, sharpSize, controller.signal)
          .then((img) => {
            if (!stillWantedSharp(idx, sharpSize)) return;
            beginUpload(idx, sharpSize, img);
          })
          .catch((err) => {
            if (isAbort(err)) return;
            console.warn(err);
            failed.set(key, err);
          })
          .finally(() => {
            const curJob = sharpJobs.get(key);
            if (curJob && curJob.controller === controller) sharpJobs.delete(key);
          });
      }
    }

    /* Make sure 512 GPU textures exist for the three on screen (and neighbours). */
    for (let d = -2; d <= 4; d++) {
      const idx = wrapIndex(cur + d);
      if (images[512][idx] && !getCompleteTex(idx, 512) && !uploads.some((u) => u.key === idx + ":512")) {
        beginUpload(idx, 512, images[512][idx]);
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* Movement                                                            */
  /* ------------------------------------------------------------------ */

  function pushSpeed(delta, isRealPush) {
    state.speed = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, state.speed + delta));
    if (isRealPush && delta !== 0) {
      state.driftSign = Math.sign(delta) || state.driftSign;
      hideHint();
    }
  }

  function hideHint() {
    if (state.hinted) return;
    state.hinted = true;
    const el = document.getElementById("scroll-hint");
    el.style.transitionDelay = "0s";
    el.classList.add("is-hidden");
  }

  function wheelDeltaPixels(e) {
    let dy = e.deltaY;
    if (e.deltaMode === 1) dy *= 16;
    else if (e.deltaMode === 2) dy *= window.innerHeight;
    return dy;
  }

  window.addEventListener(
    "wheel",
    (e) => {
      e.preventDefault();
      const dy = Math.max(-240, Math.min(240, wheelDeltaPixels(e)));
      pushSpeed(dy * 0.0022, true);
    },
    { passive: false }
  );

  function onPointerDown(e) {
    if (e.target.closest("#cards, #nav, a, button")) return;
    state.dragging = true;
    state.lastY = e.clientY;
    document.body.classList.add("is-dragging");
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (_) {}
  }
  function onPointerMove(e) {
    if (!state.dragging) return;
    const dy = e.clientY - state.lastY;
    state.lastY = e.clientY;
    /* Every pixel dragged upward adds 0.008; downward subtracts. */
    pushSpeed(-dy * 0.008, true);
  }
  function onPointerUp(e) {
    state.dragging = false;
    document.body.classList.remove("is-dragging");
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch (_) {}
  }
  canvas.addEventListener("pointerdown", onPointerDown);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("pointercancel", onPointerUp);

  window.addEventListener("keydown", (e) => {
    if (e.repeat && (e.key === " " || e.code === "Space")) return;
    switch (e.key) {
      case "ArrowDown":
      case "PageDown":
        e.preventDefault();
        pushSpeed(0.9, true);
        break;
      case "ArrowUp":
      case "PageUp":
        e.preventDefault();
        pushSpeed(-0.9, true);
        break;
      case " ":
        e.preventDefault();
        state.paused = !state.paused;
        hideHint();
        break;
      default:
        if (e.code === "Space") {
          e.preventDefault();
          state.paused = !state.paused;
          hideHint();
        }
    }
  });

  document.getElementById("card-next").addEventListener("click", (e) => {
    e.preventDefault();
    pushSpeed(1.5, true);
  });

  document.querySelectorAll("#nav a").forEach((a) => {
    a.addEventListener("click", (e) => e.preventDefault());
  });

  function stepMotion(dt) {
    const target = state.reducedMotion || state.paused ? 0 : DRIFT * state.driftSign;
    const faster = Math.abs(state.speed) > Math.abs(target) + 1e-6;
    const rate = faster ? 1.6 : 0.8;
    state.speed = target + (state.speed - target) * Math.exp(-rate * dt);
    if (Math.abs(state.speed) > MAX_SPEED) {
      state.speed = Math.sign(state.speed) * MAX_SPEED;
    }
    state.T += state.speed * dt;
    /* Keep T bounded to protect floats, wrapping by whole rings. */
    if (state.T > 330 || state.T < -330) {
      state.T -= Math.floor(state.T / N) * N;
      if (state.T < 0) state.T += N;
    }
  }

  /* ------------------------------------------------------------------ */
  /* Overlay UI                                                          */
  /* ------------------------------------------------------------------ */

  const chapterLabelEl = document.getElementById("chapter-label");
  const line1El = document.getElementById("line-1");
  const line2El = document.getElementById("line-2");
  const headlineBlock = document.getElementById("headline-block");
  const nextTitleEl = document.getElementById("next-title");
  const nextLineEl = document.getElementById("next-line");
  const nextThumb = document.getElementById("next-thumb");
  const nextSwap = document.querySelector(".next-swap");
  const heightNumEl = document.getElementById("height-num");
  const rulerDot = document.getElementById("ruler-dot");
  const rulerTicks = document.getElementById("ruler-ticks");

  let chapterAnimating = false;
  let shownChapter = null;
  let pendingChapter = null;
  let shownNext = -1;
  let displayHeight = heightAt(START_T);

  function buildRuler() {
    rulerTicks.innerHTML = "";
    for (let m = 0; m <= 240; m += 10) {
      const tick = document.createElement("div");
      tick.className = "ruler-tick " + (m % 60 === 0 ? "major" : "minor");
      tick.style.bottom = (m / 240) * 100 + "%";
      rulerTicks.appendChild(tick);
      if (m % 60 === 0) {
        const lab = document.createElement("div");
        lab.className = "ruler-label";
        lab.textContent = m + " m";
        lab.style.bottom = (m / 240) * 100 + "%";
        rulerTicks.appendChild(lab);
      }
    }
  }
  buildRuler();

  function applyChapter(ch, animate) {
    if (!animate) {
      chapterLabelEl.textContent = ch.label;
      line1El.textContent = ch.lines[0];
      line2El.textContent = ch.lines[1];
      shownChapter = ch;
      return;
    }
    if (chapterAnimating) {
      pendingChapter = ch;
      return;
    }
    chapterAnimating = true;
    headlineBlock.classList.remove("is-entering");
    headlineBlock.classList.add("is-leaving");
    window.setTimeout(() => {
      chapterLabelEl.textContent = ch.label;
      line1El.textContent = ch.lines[0];
      line2El.textContent = ch.lines[1];
      headlineBlock.classList.remove("is-leaving");
      void headlineBlock.offsetWidth;
      headlineBlock.classList.add("is-entering");
      shownChapter = ch;
      window.setTimeout(() => {
        headlineBlock.classList.remove("is-entering");
        chapterAnimating = false;
        if (pendingChapter && pendingChapter !== shownChapter) {
          const next = pendingChapter;
          pendingChapter = null;
          applyChapter(next, true);
        } else {
          pendingChapter = null;
        }
      }, 860);
    }, 820);
  }

  function updateCard(nextIdx, animate) {
    const pic = PICTURES[nextIdx];
    const apply = () => {
      nextTitleEl.textContent = pic.title;
      nextLineEl.textContent = pic.line;
      nextThumb.src = pictureUrl(pic, 512);
      nextThumb.alt = pic.title;
      shownNext = nextIdx;
    };
    if (!animate || shownNext < 0) {
      apply();
      return;
    }
    nextSwap.classList.add("is-fading");
    window.setTimeout(() => {
      apply();
      nextSwap.classList.remove("is-fading");
    }, 160);
  }

  function updateUI() {
    const cssW = canvas.clientWidth || window.innerWidth;
    const cssH = canvas.clientHeight || window.innerHeight;
    const dominant = dominantIndex(state.T, cssW, cssH);
    const nextIdx = wrapIndex(dominant + 1);
    const ch = chapterFor(dominant);
    if (shownChapter !== ch) applyChapter(ch, shownChapter !== null && state.ready);
    if (shownNext !== nextIdx) updateCard(nextIdx, state.ready);
    const h = heightAt(state.T);
    displayHeight = h;
    const rounded = String(Math.round(displayHeight));
    if (heightNumEl.textContent !== rounded) heightNumEl.textContent = rounded;
    const pct = Math.min(1, Math.max(0, displayHeight / 240));
    const pctCss = pct * 100 + "%";
    if (rulerDot.style.bottom !== pctCss) rulerDot.style.bottom = pctCss;
  }

  /* ------------------------------------------------------------------ */
  /* Main loop                                                           */
  /* ------------------------------------------------------------------ */

  function frame(ts) {
    if (!state.lastTs) state.lastTs = ts;
    let dt = (ts - state.lastTs) / 1000;
    state.lastTs = ts;
    if (dt > 0) {
      state.hz = state.hz * 0.9 + (1 / dt) * 0.1;
    }
    /* Clamp only the integration step so a tab-switch does not jump the dive.
       Hz must be measured from the real frame interval. */
    if (dt > 0.05) dt = 0.05;
    state.frameDt = dt;
    if (state.ready && !state.loadError) {
      stepMotion(dt);
      const twoStrips = state.hz < 90;
      processUploads(twoStrips);
      scheduleTextures();
      updateUI();
    }
    draw(ts);
    requestAnimationFrame(frame);
  }

  /* ------------------------------------------------------------------ */
  /* Boot                                                                */
  /* ------------------------------------------------------------------ */

  function fail(message) {
    state.loadError = message;
    loaderError.hidden = false;
    loaderError.textContent = message;
    loaderEl.classList.remove("is-done");
  }

  async function loadAll512() {
    let done = 0;
    const update = () => {
      loaderFill.style.width = (done / N) * 100 + "%";
    };
    update();
    const jobs = PICTURES.map((_, i) =>
      ensureImage(i, 512).then((img) => {
        done += 1;
        update();
        return img;
      })
    );
    const results = await Promise.allSettled(jobs);
    const firstFail = results.find((r) => r.status === "rejected");
    if (firstFail) {
      throw firstFail.reason;
    }
  }

  function reveal() {
    loaderEl.classList.add("is-done");
    window.setTimeout(() => {
      loaderEl.style.display = "none";
      for (const el of document.querySelectorAll(".ui-enter")) el.classList.add("is-in");
      document.getElementById("scroll-hint").style.transitionDelay = "0.5s";
    }, 1000);
    state.ready = true;
    updateUI();
  }

  function currentLevels() {
    const k = wrapIndex(Math.floor(state.T));
    const out = {};
    for (let d = 0; d <= 2; d++) {
      const idx = wrapIndex(k + d);
      const slot = bestComplete(idx);
      out[idx] = slot ? slot.size : 0;
    }
    return out;
  }

  function layerEffects() {
    const w = canvas.width;
    const h = canvas.height;
    const k = Math.floor(state.T);
    const f = state.T - k;
    const S = coverSize(w, h, f);
    return layers.map((L, i) => {
      const sizePx = S / Math.pow(2, i);
      const texSize = (L.b && L.fade > 0.5 && L.b.size) || (L.a && L.a.size) || 0;
      const ppt = texSize ? sizePx / texSize : 0;
      const strength = Math.max(0, Math.min(1, (ppt - 0.7) / 2.4)) * 1.4;
      const pic = L.index >= 0 ? PICTURES[L.index].title : null;
      const water = L.index >= 0 ? PICTURES[L.index].water : null;
      return {
        index: L.index,
        title: pic,
        sizePx,
        texSize,
        fade: L.fade,
        sizeA: L.a && L.a.complete ? L.a.size : 0,
        sizeB: L.b && L.b.complete ? L.b.size : 0,
        pixelsPerTexel: ppt,
        sharpenStrength: strength,
        water: !!water,
        waterRegion: water || null,
        reducedMotion: state.reducedMotion,
      };
    });
  }

  window.__AERIS__ = {
    get ready() {
      return state.ready;
    },
    get loadError() {
      return state.loadError;
    },
    getT() {
      return state.T;
    },
    setT(t) {
      state.T = t;
      state.speed = 0;
      for (const L of layers) {
        L.index = -1;
        L.a = null;
        L.b = null;
        L.fade = 0;
        L.shownSize = 0;
      }
      abortStaleSharp();
      cancelStaleSharpUploads();
      const cur = wrapIndex(Math.floor(state.T));
      for (const d of [0, 1, -1, 2, -2]) {
        const idx = wrapIndex(cur + d);
        if (!images[1024][idx] && !failed.has(idx + ":1024")) {
          ensureImage(idx, 1024).catch(() => {});
        }
      }
      scheduleTextures();
      updateUI();
    },
    setSpeed(s) {
      state.speed = s;
    },
    setPaused(p) {
      state.paused = !!p;
      if (state.paused) state.speed = 0;
    },
    hideHint,
    boundLayers() {
      return layers.map((L) => ({
        index: L.index,
        title: L.index >= 0 ? PICTURES[L.index].title : null,
        sizeA: L.a && L.a.complete ? L.a.size : 0,
        sizeB: L.b && L.b.complete ? L.b.size : 0,
        pictureA: L.a ? L.a.picture : -1,
        fade: L.fade,
      }));
    },
    layerEffects,
    getState() {
      return {
        T: state.T,
        speed: state.speed,
        ready: state.ready,
        loadError: state.loadError,
        dpr: state.dpr,
        hz: state.hz,
        hinted: state.hinted,
        mipMode,
        sharp: sharpTargetSize(),
        levels: currentLevels(),
        failed: [...failed.keys()],
        pool4096: tex4096Pool.length,
        pool: tex4096Pool.map((s) => ({ picture: s.picture, complete: s.complete, inUse: s.inUse })),
        uploads: uploads.map((u) => ({ key: u.key, y: u.y, mipPhase: u.mipPhase, size: u.size })),
        sharpJobs: [...sharpJobs.keys()],
        unpackSkipRowsOk,
      };
    },
    samplePixels() {
      /* Read after a fresh draw so capture does not need preserveDrawingBuffer. */
      draw(typeof state.lastTs === "number" ? state.lastTs : 0);
      const center = new Uint8Array(4);
      const corner = new Uint8Array(4);
      gl.readPixels(canvas.width >> 1, canvas.height >> 1, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, center);
      gl.readPixels(8, 8, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, corner);
      return {
        center: [...center],
        corner: [...corner],
        canvasW: canvas.width,
        canvasH: canvas.height,
      };
    },
  };

  (async function boot() {
    try {
      resize();
      initSharpPool();
      const fontsReady = Promise.race([
        document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
        new Promise((resolve) => setTimeout(resolve, 3000)),
      ]).catch(() => {});
      await Promise.all([loadAll512(), fontsReady]);
      /* Upload the starting trio at 512 before revealing. */
      const startK = Math.floor(START_T);
      for (let i = 0; i < N; i++) {
        beginUpload(i, 512, images[512][i]);
      }
      /* Drain the initial 512 uploads so every picture is GPU-ready at preview size. */
      let guard = 0;
      while (uploads.length && guard++ < 4000) {
        processUploads(false);
      }
      updateUI();
      reveal();
    } catch (err) {
      console.error(err);
      fail(
        "A required photograph failed to load. The official image URL did not succeed; no substitute was used. " +
          (err && err.message ? err.message : String(err))
      );
    }
  })();

  requestAnimationFrame(frame);
})();
