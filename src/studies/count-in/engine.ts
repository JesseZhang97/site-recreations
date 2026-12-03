import type { Grid, VoiceId } from "./tracks"
import { voices } from "./tracks"

function noiseBuffer(ctx: AudioContext, seconds: number) {
  const length = Math.floor(ctx.sampleRate * seconds)
  const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  for (let i = 0; i < length; i += 1) data[i] = Math.random() * 2 - 1
  return buffer
}

function tone(
  ctx: AudioContext,
  time: number,
  type: OscillatorType,
  freq: number,
  duration: number,
  gain = 0.22,
  endFreq?: number,
) {
  const osc = ctx.createOscillator()
  const amp = ctx.createGain()
  osc.type = type
  osc.frequency.setValueAtTime(freq, time)
  if (endFreq) osc.frequency.exponentialRampToValueAtTime(endFreq, time + duration)
  amp.gain.setValueAtTime(gain, time)
  amp.gain.exponentialRampToValueAtTime(0.001, time + duration)
  osc.connect(amp)
  amp.connect(ctx.destination)
  osc.start(time)
  osc.stop(time + duration + 0.02)
}

function burst(
  ctx: AudioContext,
  time: number,
  duration: number,
  highpass: number,
  gain = 0.28,
) {
  const src = ctx.createBufferSource()
  src.buffer = noiseBuffer(ctx, duration)
  const filter = ctx.createBiquadFilter()
  filter.type = "highpass"
  filter.frequency.value = highpass
  const amp = ctx.createGain()
  amp.gain.setValueAtTime(gain, time)
  amp.gain.exponentialRampToValueAtTime(0.001, time + duration)
  src.connect(filter)
  filter.connect(amp)
  amp.connect(ctx.destination)
  src.start(time)
  src.stop(time + duration + 0.02)
}

export function playVoice(ctx: AudioContext, id: VoiceId, time: number) {
  switch (id) {
    case "tap":
      tone(ctx, time, "sine", 72, 0.14, 0.5, 38)
      burst(ctx, time, 0.04, 800, 0.12)
      break
    case "palm":
      burst(ctx, time, 0.12, 1400, 0.32)
      tone(ctx, time, "triangle", 420, 0.06, 0.08)
      break
    case "floor":
      tone(ctx, time, "sawtooth", 56, 0.22, 0.16, 42)
      break
    case "stringA":
      tone(ctx, time, "triangle", 392, 0.32, 0.14, 280)
      break
    case "stringB":
      tone(ctx, time, "triangle", 494, 0.28, 0.12, 330)
      break
    case "stringC":
      tone(ctx, time, "triangle", 587, 0.26, 0.11, 400)
      break
    case "wash":
      tone(ctx, time, "sine", 196, 0.7, 0.07)
      tone(ctx, time, "sine", 247, 0.7, 0.05)
      break
  }
}

export class CountInEngine {
  private ctx: AudioContext | null = null
  private timer: number | null = null
  private nextNote = 0
  private step = 0
  playing = false
  bpm = 108
  follow = true
  grid: Grid
  onStep: ((step: number) => void) | null = null

  constructor(grid: Grid, bpm: number) {
    this.grid = grid
    this.bpm = bpm
  }

  private context() {
    if (!this.ctx) this.ctx = new AudioContext()
    return this.ctx
  }

  private secondsPerStep() {
    return 60 / this.bpm / 4
  }

  private schedule(step: number, time: number) {
    voices.forEach((voice, row) => {
      if (this.grid[row]?.[step]) playVoice(this.context(), voice.id, time)
    })
  }

  private tick = () => {
    if (!this.playing) return
    const ctx = this.context()
    const horizon = ctx.currentTime + 0.12
    while (this.nextNote < horizon) {
      this.schedule(this.step, this.nextNote)
      if (this.follow) this.onStep?.(this.step)
      this.step = (this.step + 1) % 16
      this.nextNote += this.secondsPerStep()
    }
    this.timer = window.setTimeout(this.tick, 25)
  }

  async start() {
    const ctx = this.context()
    await ctx.resume()
    this.playing = true
    this.step = 0
    this.nextNote = ctx.currentTime + 0.05
    if (this.timer) window.clearTimeout(this.timer)
    this.tick()
  }

  stop() {
    this.playing = false
    if (this.timer) window.clearTimeout(this.timer)
    this.timer = null
    this.onStep?.(-1)
  }
}
