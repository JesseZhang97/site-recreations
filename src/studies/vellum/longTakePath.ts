import { photos, type Photo, type PhotoId } from "./beats"

export type Vec3 = [number, number, number]

const ASPECT = 16 / 9

export function clamp(value: number, min = 0, max = 1) {
  return Math.min(max, Math.max(min, value))
}

export function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t
}

export function smoothstep(t: number) {
  const x = clamp(t)
  return x * x * (3 - 2 * x)
}

export function fadeIn(progress: number, from: number, to: number) {
  if (progress <= from) return 0
  if (progress >= to) return 1
  return smoothstep((progress - from) / Math.max(0.001, to - from))
}

export function rangeOpacity(progress: number, from: number, peak: number, to: number) {
  if (progress <= from || progress >= to) return 0
  const inDur = Math.max(0.001, peak - from)
  const outDur = Math.max(0.001, to - peak)
  const holdIn = inDur * 0.08
  const holdOut = outDur * 0.06
  if (progress < peak - holdIn) {
    return smoothstep((progress - from) / Math.max(0.001, inDur - holdIn))
  }
  if (progress <= peak + holdOut) return 1
  return 1 - smoothstep((progress - (peak + holdOut)) / Math.max(0.001, outDur - holdOut))
}

export function cardOpacity(progress: number, from: number, to: number) {
  if (progress <= from || progress >= to) return 0
  const fade = Math.min(0.1, Math.max(0.001, (to - from) * 0.32))
  if (progress < from + fade) return smoothstep((progress - from) / fade)
  if (progress > to - fade) return 1 - smoothstep((progress - (to - fade)) / fade)
  return 1
}

function photoById(id: PhotoId): Photo {
  const found = photos.find((photo) => photo.id === id)
  if (!found) throw new Error(`Unknown Vellum photo: ${id}`)
  return found
}

export function planeSize(photo: Photo) {
  const width = 1 / photo.subjectWidth
  const height = width / ASPECT
  return { width, height }
}

/** World position of an image UV (origin top-left) after anchoring the court at the origin. */
export function uvWorld(photo: Photo, u: number, v: number): Vec3 {
  const { width, height } = planeSize(photo)
  return [(u - photo.anchor[0]) * width, (photo.anchor[1] - v) * height, 0]
}

export function imageCenter(photo: Photo): Vec3 {
  return uvWorld(photo, 0.5, 0.5)
}

export function composedDistance(photo: Photo, fovDeg: number, fill: number) {
  const { height } = planeSize(photo)
  const visible = height / fill
  return visible / (2 * Math.tan((fovDeg * Math.PI) / 360))
}

type LookAt = "center" | "anchor" | "mark"

type LookRef = { photo: PhotoId; at: LookAt; w: number }
type DistRef = { photo: PhotoId; fill: number; w: number }

type CameraKey = {
  p: number
  look: readonly LookRef[]
  dist: readonly DistRef[]
  yaw: number
  pitch: number
  roll: number
  fov: number
}

/**
 * Scroll-driven camera keys. Each pose is expressed as a blend of
 * photograph framings so the court/tree stays registered in world space
 * while the camera dollies in, tracks the mark, and pulls back.
 * Angles stay small so the stills do not read as tilted billboards.
 */
const cameraKeys: readonly CameraKey[] = [
  {
    p: 0,
    look: [{ photo: "room", at: "center", w: 1 }],
    dist: [{ photo: "room", fill: 1.12, w: 1 }],
    yaw: 0.008,
    pitch: 0.012,
    roll: 0,
    fov: 36,
  },
  {
    p: 0.11,
    look: [
      { photo: "room", at: "center", w: 0.7 },
      { photo: "room", at: "anchor", w: 0.3 },
    ],
    dist: [{ photo: "room", fill: 1.16, w: 1 }],
    yaw: 0.012,
    pitch: 0.016,
    roll: 0,
    fov: 35.5,
  },
  {
    p: 0.13,
    look: [
      { photo: "room", at: "center", w: 0.7 },
      { photo: "room", at: "anchor", w: 0.3 },
    ],
    dist: [{ photo: "room", fill: 1.16, w: 1 }],
    yaw: 0.012,
    pitch: 0.016,
    roll: 0,
    fov: 35.5,
  },
  // Prefer each still's native framing. middesk splits the room-to-desk
  // pose jump so the two figures do not have to register in one morph.
  {
    p: 0.16,
    look: [
      { photo: "room", at: "center", w: 0.4 },
      { photo: "middesk", at: "center", w: 0.6 },
    ],
    dist: [
      { photo: "room", fill: 1.18, w: 0.35 },
      { photo: "middesk", fill: 1.16, w: 0.65 },
    ],
    yaw: 0.014,
    pitch: 0.018,
    roll: -0.002,
    fov: 35.2,
  },
  {
    p: 0.2,
    look: [
      { photo: "middesk", at: "center", w: 0.7 },
      { photo: "middesk", at: "anchor", w: 0.3 },
    ],
    dist: [{ photo: "middesk", fill: 1.16, w: 1 }],
    yaw: 0.016,
    pitch: 0.022,
    roll: -0.004,
    fov: 35,
  },
  {
    p: 0.22,
    look: [
      { photo: "stepdesk", at: "center", w: 0.68 },
      { photo: "stepdesk", at: "anchor", w: 0.32 },
    ],
    dist: [{ photo: "stepdesk", fill: 1.155, w: 1 }],
    yaw: 0.0165,
    pitch: 0.023,
    roll: -0.0045,
    fov: 34.9,
  },
  {
    p: 0.23,
    look: [
      { photo: "neardesk", at: "center", w: 0.65 },
      { photo: "neardesk", at: "anchor", w: 0.35 },
    ],
    dist: [{ photo: "neardesk", fill: 1.15, w: 1 }],
    yaw: 0.017,
    pitch: 0.024,
    roll: -0.005,
    fov: 34.8,
  },
  {
    p: 0.26,
    look: [
      { photo: "desk", at: "center", w: 0.55 },
      { photo: "desk", at: "anchor", w: 0.45 },
    ],
    dist: [{ photo: "desk", fill: 1.14, w: 1 }],
    yaw: 0.018,
    pitch: 0.026,
    roll: -0.006,
    fov: 34.6,
  },
  {
    p: 0.32,
    look: [
      { photo: "desk", at: "anchor", w: 0.55 },
      { photo: "floor", at: "anchor", w: 0.45 },
    ],
    dist: [
      { photo: "desk", fill: 1.16, w: 0.4 },
      { photo: "floor", fill: 1.14, w: 0.6 },
    ],
    yaw: 0.02,
    pitch: 0.03,
    roll: -0.006,
    fov: 34.3,
  },
  {
    p: 0.38,
    look: [{ photo: "floor", at: "anchor", w: 1 }],
    dist: [{ photo: "floor", fill: 1.14, w: 1 }],
    yaw: 0.022,
    pitch: 0.034,
    roll: -0.006,
    fov: 34.2,
  },
  {
    p: 0.44,
    look: [{ photo: "midplan", at: "anchor", w: 1 }],
    dist: [{ photo: "midplan", fill: 1.13, w: 1 }],
    yaw: 0.026,
    pitch: 0.035,
    roll: -0.003,
    fov: 33.9,
  },
  {
    p: 0.47,
    look: [{ photo: "eaveplan", at: "anchor", w: 1 }],
    dist: [{ photo: "eaveplan", fill: 1.13, w: 1 }],
    yaw: 0.0275,
    pitch: 0.0355,
    roll: -0.002,
    fov: 33.8,
  },
  {
    p: 0.48,
    look: [{ photo: "riseplan", at: "anchor", w: 1 }],
    dist: [{ photo: "riseplan", fill: 1.13, w: 1 }],
    yaw: 0.029,
    pitch: 0.036,
    roll: -0.001,
    fov: 33.7,
  },
  {
    p: 0.51,
    look: [{ photo: "plan", at: "anchor", w: 1 }],
    dist: [{ photo: "plan", fill: 1.12, w: 1 }],
    yaw: 0.032,
    pitch: 0.038,
    roll: 0,
    fov: 33.5,
  },
  {
    p: 0.63,
    look: [{ photo: "massing", at: "anchor", w: 1 }],
    dist: [{ photo: "massing", fill: 1.12, w: 1 }],
    yaw: 0.036,
    pitch: 0.038,
    roll: 0.003,
    fov: 33.2,
  },
  {
    p: 0.73,
    look: [{ photo: "rooms", at: "anchor", w: 1 }],
    dist: [{ photo: "rooms", fill: 1.12, w: 1 }],
    yaw: 0.03,
    pitch: 0.04,
    roll: 0.002,
    fov: 33,
  },
  {
    p: 0.78,
    look: [
      { photo: "midmark", at: "anchor", w: 0.75 },
      { photo: "midmark", at: "center", w: 0.25 },
    ],
    dist: [{ photo: "midmark", fill: 1.13, w: 1 }],
    yaw: 0.016,
    pitch: 0.042,
    roll: -0.002,
    fov: 32.9,
  },
  {
    p: 0.81,
    look: [
      { photo: "lidmark", at: "anchor", w: 0.75 },
      { photo: "lidmark", at: "center", w: 0.25 },
    ],
    dist: [{ photo: "lidmark", fill: 1.125, w: 1 }],
    yaw: 0.01,
    pitch: 0.044,
    roll: -0.003,
    fov: 32.8,
  },
  {
    p: 0.82,
    look: [
      { photo: "roofmark", at: "anchor", w: 0.55 },
      { photo: "roofmark", at: "mark", w: 0.45 },
    ],
    dist: [{ photo: "roofmark", fill: 1.12, w: 1 }],
    yaw: 0.004,
    pitch: 0.046,
    roll: -0.005,
    fov: 32.7,
  },
  {
    p: 0.83,
    look: [
      { photo: "mark", at: "anchor", w: 0.35 },
      { photo: "mark", at: "mark", w: 0.65 },
    ],
    dist: [{ photo: "mark", fill: 1.08, w: 1 }],
    yaw: -0.012,
    pitch: 0.05,
    roll: -0.008,
    fov: 32.5,
  },
  {
    p: 0.87,
    look: [
      { photo: "mark", at: "anchor", w: 0.25 },
      { photo: "pull", at: "anchor", w: 0.5 },
      { photo: "pull", at: "mark", w: 0.25 },
    ],
    dist: [
      { photo: "mark", fill: 1.12, w: 0.35 },
      { photo: "pull", fill: 1.14, w: 0.65 },
    ],
    yaw: 0,
    pitch: 0.036,
    roll: -0.005,
    fov: 33.5,
  },
  {
    p: 0.9,
    look: [
      { photo: "pull", at: "anchor", w: 0.7 },
      { photo: "pull", at: "center", w: 0.3 },
    ],
    dist: [{ photo: "pull", fill: 1.12, w: 1 }],
    yaw: 0.006,
    pitch: 0.028,
    roll: -0.002,
    fov: 34.2,
  },
  // midtable splits the pull-to-table scale jump so the closer still
  // does not linger as a mid-framed rectangle on the wider desk.
  {
    p: 0.925,
    look: [
      { photo: "midtable", at: "center", w: 0.55 },
      { photo: "midtable", at: "anchor", w: 0.3 },
      { photo: "midtable", at: "mark", w: 0.15 },
    ],
    dist: [{ photo: "midtable", fill: 1.14, w: 1 }],
    yaw: 0.006,
    pitch: 0.024,
    roll: -0.001,
    fov: 34.8,
  },
  {
    p: 0.937,
    look: [
      { photo: "widentable", at: "center", w: 0.55 },
      { photo: "widentable", at: "anchor", w: 0.3 },
      { photo: "widentable", at: "mark", w: 0.15 },
    ],
    dist: [{ photo: "widentable", fill: 1.14, w: 1 }],
    yaw: 0.006,
    pitch: 0.021,
    roll: 0,
    fov: 35.2,
  },
  {
    p: 0.95,
    look: [
      { photo: "table", at: "center", w: 0.7 },
      { photo: "table", at: "anchor", w: 0.3 },
    ],
    dist: [{ photo: "table", fill: 1.14, w: 1 }],
    yaw: 0.006,
    pitch: 0.018,
    roll: 0,
    fov: 35.8,
  },
  {
    p: 1,
    look: [{ photo: "table", at: "center", w: 1 }],
    dist: [{ photo: "table", fill: 1.1, w: 1 }],
    yaw: 0.004,
    pitch: 0.014,
    roll: 0,
    fov: 36.5,
  },
]


function lookPoint(photo: Photo, at: LookAt): Vec3 {
  if (at === "anchor") return [0, 0, 0]
  if (at === "mark") {
    const mark = "mark" in photo ? photo.mark : undefined
    if (mark) return uvWorld(photo, mark[0], mark[1])
    return [0, 0, 0]
  }
  return imageCenter(photo)
}

function blendVec(parts: readonly { point: Vec3; w: number }[]): Vec3 {
  let wx = 0
  let wy = 0
  let wz = 0
  let sum = 0
  for (const part of parts) {
    wx += part.point[0] * part.w
    wy += part.point[1] * part.w
    wz += part.point[2] * part.w
    sum += part.w
  }
  const d = Math.max(0.0001, sum)
  return [wx / d, wy / d, wz / d]
}

function blendNum(parts: readonly { value: number; w: number }[]) {
  let acc = 0
  let sum = 0
  for (const part of parts) {
    acc += part.value * part.w
    sum += part.w
  }
  return acc / Math.max(0.0001, sum)
}

type ResolvedKey = {
  p: number
  lookAt: Vec3
  position: Vec3
  fov: number
  roll: number
}

function resolveKey(key: CameraKey): ResolvedKey {
  const lookAt = blendVec(
    key.look.map((part) => ({ point: lookPoint(photoById(part.photo), part.at), w: part.w })),
  )
  const distance = blendNum(
    key.dist.map((part) => ({
      value: composedDistance(photoById(part.photo), key.fov, part.fill),
      w: part.w,
    })),
  )
  const cy = Math.cos(key.yaw)
  const sy = Math.sin(key.yaw)
  const cp = Math.cos(key.pitch)
  const sp = Math.sin(key.pitch)
  const dx = sy * cp
  const dy = sp
  const dz = cy * cp
  return {
    p: key.p,
    lookAt,
    position: [
      lookAt[0] + dx * distance,
      lookAt[1] + dy * distance,
      lookAt[2] + dz * distance,
    ],
    fov: key.fov,
    roll: key.roll,
  }
}

const resolvedKeys = cameraKeys.map(resolveKey)

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t
  const t3 = t2 * t
  return 0.5 * (
    2 * p1 +
    (-p0 + p2) * t +
    (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
    (-p0 + 3 * p1 - 3 * p2 + p3) * t3
  )
}

function catmullVec(p0: Vec3, p1: Vec3, p2: Vec3, p3: Vec3, t: number): Vec3 {
  return [
    catmullRom(p0[0], p1[0], p2[0], p3[0], t),
    catmullRom(p0[1], p1[1], p2[1], p3[1], t),
    catmullRom(p0[2], p1[2], p2[2], p3[2], t),
  ]
}

export type CameraPose = {
  position: Vec3
  lookAt: Vec3
  fov: number
  roll: number
}

export function evaluateCamera(progress: number): CameraPose {
  const p = clamp(progress)
  const keys = resolvedKeys
  if (p <= keys[0].p) {
    return { position: keys[0].position, lookAt: keys[0].lookAt, fov: keys[0].fov, roll: keys[0].roll }
  }
  const last = keys[keys.length - 1]
  if (p >= last.p) {
    return { position: last.position, lookAt: last.lookAt, fov: last.fov, roll: last.roll }
  }
  let i = 0
  while (i < keys.length - 2 && keys[i + 1].p < p) i += 1
  const k0 = keys[Math.max(0, i - 1)]
  const k1 = keys[i]
  const k2 = keys[i + 1]
  const k3 = keys[Math.min(keys.length - 1, i + 2)]
  const t = (p - k1.p) / Math.max(0.0001, k2.p - k1.p)
  return {
    position: catmullVec(k0.position, k1.position, k2.position, k3.position, t),
    lookAt: catmullVec(k0.lookAt, k1.lookAt, k2.lookAt, k3.lookAt, t),
    fov: catmullRom(k0.fov, k1.fov, k2.fov, k3.fov, t),
    roll: catmullRom(k0.roll, k1.roll, k2.roll, k3.roll, t),
  }
}

export function photoAlphas(progress: number): Record<PhotoId, number> {
  const ranked = photos
    .map((photo, index) => ({
      id: photo.id,
      index,
      w: rangeOpacity(progress, photo.from, photo.peak, photo.to),
    }))
    .filter((item) => item.w > 0)
    .sort((a, b) => b.w - a.w)
    .slice(0, 2)
    .sort((a, b) => a.index - b.index)
  const out = Object.fromEntries(photos.map((photo) => [photo.id, 0])) as Record<PhotoId, number>
  if (ranked.length === 1) {
    out[ranked[0].id] = 1
  } else if (ranked.length === 2) {
    const [rear, front] = ranked
    out[rear.id] = 1
    // Cover the outgoing still with the incoming weight so the new
    // framing reaches full opacity at its own peak instead of lingering
    // as a weighted double image.
    out[front.id] = front.w
  }
  return out
}

export function frameOpacity(progress: number) {
  return fadeIn(progress, 0.03, 0.09) * (1 - fadeIn(progress, 0.94, 0.995))
}
