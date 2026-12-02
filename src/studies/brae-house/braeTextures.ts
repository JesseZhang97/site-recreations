import { useLoader } from "@react-three/fiber"
import { useMemo } from "react"
import * as THREE from "three"
import daySrc from "./assets/brae-day.jpg"
import letterSrc from "./assets/brae-letter.jpg"
import pathSrc from "./assets/brae-path.jpg"
import roomsSrc from "./assets/brae-rooms.jpg"

type Crop = {
  /** Source rectangle in 0–1 UV, origin at the top left of the plate. */
  box: [number, number, number, number]
  repeat?: [number, number]
  mirror?: boolean
  even?: boolean
  anisotropy?: number
  colorSpace?: THREE.ColorSpace
  wrap?: THREE.Wrapping
  maxSize?: number
}

function evenLighting(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")
  if (!ctx) return
  const { width: w, height: h } = canvas
  const src = ctx.getImageData(0, 0, w, h)
  const blur = document.createElement("canvas")
  blur.width = w
  blur.height = h
  const bctx = blur.getContext("2d")
  if (!bctx) return
  bctx.filter = "blur(18px)"
  bctx.drawImage(canvas, 0, 0)
  const low = bctx.getImageData(0, 0, w, h).data
  const data = src.data
  let mean = 0
  for (let i = 0; i < low.length; i += 4) mean += (low[i] + low[i + 1] + low[i + 2]) / 3
  mean /= w * h
  for (let i = 0; i < data.length; i += 4) {
    const l = (low[i] + low[i + 1] + low[i + 2]) / 3 || 1
    const k = mean / l
    data[i] = Math.min(255, data[i] * k)
    data[i + 1] = Math.min(255, data[i + 1] * k)
    data[i + 2] = Math.min(255, data[i + 2] * k)
  }
  ctx.putImageData(src, 0, 0)
}

function sourceImage(tex: THREE.Texture) {
  const img = tex.image as HTMLImageElement | ImageBitmap | HTMLCanvasElement | undefined
  if (!img) return null
  return img
}

function drawCrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | ImageBitmap | HTMLCanvasElement,
  box: [number, number, number, number],
  dx: number,
  dy: number,
  dw: number,
  dh: number,
  flipX = false,
  flipY = false,
) {
  const iw = "width" in img ? (img as HTMLImageElement).width : 1
  const ih = "height" in img ? (img as HTMLImageElement).height : 1
  const [u0, v0, u1, v1] = box
  const sx = u0 * iw
  const sy = v0 * ih
  const sw = Math.max(1, (u1 - u0) * iw)
  const sh = Math.max(1, (v1 - v0) * ih)
  ctx.save()
  ctx.translate(dx + (flipX ? dw : 0), dy + (flipY ? dh : 0))
  ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1)
  ctx.drawImage(img as CanvasImageSource, sx, sy, sw, sh, 0, 0, dw, dh)
  ctx.restore()
}

export function cropFromTexture(tex: THREE.Texture, crop: Crop) {
  const img = sourceImage(tex)
  const out = new THREE.Texture()
  out.colorSpace = crop.colorSpace ?? THREE.SRGBColorSpace
  out.anisotropy = crop.anisotropy ?? 4
  out.wrapS = out.wrapT = crop.wrap ?? THREE.RepeatWrapping
  out.repeat.set(crop.repeat?.[0] ?? 1, crop.repeat?.[1] ?? 1)
  if (!img) return out

  const iw = (img as HTMLImageElement).width
  const ih = (img as HTMLImageElement).height
  const [u0, v0, u1, v1] = crop.box
  let w = Math.max(2, Math.round((u1 - u0) * iw))
  let h = Math.max(2, Math.round((v1 - v0) * ih))
  const cap = crop.maxSize ?? 1024
  const scale = Math.min(1, cap / Math.max(w, h))
  w = Math.max(2, Math.round(w * scale))
  h = Math.max(2, Math.round(h * scale))

  const canvas = document.createElement("canvas")
  if (crop.mirror) {
    canvas.width = w * 2
    canvas.height = h * 2
    const ctx = canvas.getContext("2d")
    if (ctx) {
      drawCrop(ctx, img, crop.box, 0, 0, w, h)
      drawCrop(ctx, img, crop.box, w, 0, w, h, true, false)
      drawCrop(ctx, img, crop.box, 0, h, w, h, false, true)
      drawCrop(ctx, img, crop.box, w, h, w, h, true, true)
    }
  } else {
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext("2d")
    if (ctx) drawCrop(ctx, img, crop.box, 0, 0, w, h)
  }
  if (crop.even) evenLighting(canvas)

  out.image = canvas
  out.needsUpdate = true
  out.flipY = true
  return out
}

function leafSprite(tex: THREE.Texture, box: [number, number, number, number]) {
  const base = cropFromTexture(tex, { box, maxSize: 512, wrap: THREE.ClampToEdgeWrapping })
  const src = base.image as HTMLCanvasElement | undefined
  if (!src) return base
  const canvas = document.createElement("canvas")
  canvas.width = src.width
  canvas.height = src.height
  const ctx = canvas.getContext("2d")
  if (!ctx) return base
  ctx.drawImage(src, 0, 0)
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = image.data
  const cx = canvas.width * 0.5
  const cy = canvas.height * 0.5
  const rx = canvas.width * 0.5
  const ry = canvas.height * 0.5
  for (let i = 0; i < data.length; i += 4) {
    const p = i / 4
    const x = p % canvas.width
    const y = Math.floor(p / canvas.width)
    const nx = (x - cx) / rx
    const ny = (y - cy) / ry
    const r = data[i] / 255
    const g = data[i + 1] / 255
    const b = data[i + 2] / 255
    const green = Math.max(0, g - r * 0.35 - b * 0.2)
    const edge = Math.max(0, 1 - Math.sqrt(nx * nx + ny * ny))
    const alpha = Math.min(1, green * 3.2) * Math.pow(edge, 0.55)
    data[i + 3] = Math.round(THREE.MathUtils.clamp(alpha, 0, 1) * 255)
  }
  ctx.putImageData(image, 0, 0)
  const out = new THREE.Texture(canvas)
  out.colorSpace = THREE.SRGBColorSpace
  out.needsUpdate = true
  out.flipY = true
  out.premultiplyAlpha = true
  out.wrapS = out.wrapT = THREE.ClampToEdgeWrapping
  return out
}

export type BraePlates = {
  path: THREE.Texture
  rooms: THREE.Texture
  letter: THREE.Texture
  day: THREE.Texture
  stone: THREE.Texture
  stoneWarm: THREE.Texture
  floor: THREE.Texture
  pathStone: THREE.Texture
  facade: THREE.Texture
  hillsPath: THREE.Texture
  hillsRooms: THREE.Texture
  hillsLetter: THREE.Texture
  sky: THREE.Texture
  leaves: THREE.Texture
  bark: THREE.Texture
  shrubs: THREE.Texture
  sofa: THREE.Texture
  wood: THREE.Texture
  desk: THREE.Texture
  paper: THREE.Texture
  kitchen: THREE.Texture
  cypress: THREE.Texture
}

export function useBraePlates(): BraePlates {
  const [path, rooms, letter, day] = useLoader(THREE.TextureLoader, [pathSrc, roomsSrc, letterSrc, daySrc])

  return useMemo(() => {
    for (const t of [path, rooms, letter, day]) {
      t.colorSpace = THREE.SRGBColorSpace
    }
    return {
      path,
      rooms,
      letter,
      day,
      stone: cropFromTexture(rooms, {
        box: [0.18, 0.02, 0.34, 0.22],
        mirror: true,
        even: true,
        repeat: [3.4, 2.8],
        maxSize: 768,
      }),
      stoneWarm: cropFromTexture(letter, {
        box: [0.16, 0.30, 0.28, 0.48],
        mirror: true,
        even: true,
        repeat: [2.6, 3],
        maxSize: 768,
      }),
      floor: cropFromTexture(letter, {
        box: [0.10, 0.84, 0.26, 0.96],
        mirror: true,
        repeat: [3.2, 3.2],
        maxSize: 768,
      }),
      pathStone: cropFromTexture(path, {
        box: [0.34, 0.82, 0.44, 0.97],
        mirror: true,
        even: true,
        repeat: [1.6, 2.2],
        maxSize: 768,
      }),
      facade: cropFromTexture(rooms, {
        box: [0.18, 0.02, 0.34, 0.22],
        mirror: true,
        even: true,
        repeat: [3.2, 2.4],
        maxSize: 768,
      }),
      hillsPath: cropFromTexture(letter, {
        box: [0.60, 0.14, 0.88, 0.44],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 1024,
      }),
      hillsRooms: cropFromTexture(letter, {
        box: [0.60, 0.14, 0.88, 0.44],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 1024,
      }),
      hillsLetter: cropFromTexture(letter, {
        box: [0.60, 0.14, 0.88, 0.44],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 1024,
      }),
      sky: cropFromTexture(path, {
        box: [0.62, 0.0, 0.98, 0.26],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 1024,
      }),
      leaves: leafSprite(path, [0.18, 0.0, 0.38, 0.22]),
      bark: cropFromTexture(path, {
        box: [0.04, 0.40, 0.12, 0.68],
        mirror: true,
        repeat: [1, 3],
        maxSize: 512,
      }),
      shrubs: cropFromTexture(path, {
        box: [0.62, 0.72, 0.78, 0.86],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 512,
      }),
      sofa: cropFromTexture(rooms, {
        box: [0.04, 0.78, 0.22, 0.96],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 512,
      }),
      wood: cropFromTexture(letter, {
        box: [0.78, 0.72, 0.96, 0.88],
        mirror: true,
        repeat: [1.6, 1.6],
        maxSize: 512,
      }),
      desk: cropFromTexture(letter, {
        box: [0.78, 0.72, 0.96, 0.88],
        wrap: THREE.RepeatWrapping,
        repeat: [1.8, 1.2],
        maxSize: 768,
      }),
      paper: cropFromTexture(letter, {
        box: [0.50, 0.54, 0.62, 0.62],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 512,
      }),
      kitchen: cropFromTexture(rooms, {
        box: [0.0, 0.42, 0.16, 0.66],
        wrap: THREE.ClampToEdgeWrapping,
        maxSize: 768,
      }),
      cypress: leafSprite(path, [0.88, 0.30, 0.95, 0.55]),
    }
  }, [path, rooms, letter, day])
}

export function disposePlates(plates: BraePlates) {
  for (const value of Object.values(plates)) {
    if (value instanceof THREE.Texture && value !== plates.path && value !== plates.rooms && value !== plates.letter && value !== plates.day) {
      value.dispose()
    }
  }
}
