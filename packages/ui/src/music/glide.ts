import { REDUCED_MOTION } from '../lib/use-media-query'

const FLICK_MS = 80
const FLICK_LEAST = 0.15
const GLIDE_MS = 325
const GLIDE_REST_MS = GLIDE_MS * 6

export interface PathPoint {
  readonly x: number
  readonly y: number
  readonly at: number
}

export function flickSpeed(
  path: readonly PathPoint[],
  now: number,
): { readonly x: number; readonly y: number } | null {
  const recent = path.filter(({ at }) => now - at <= FLICK_MS)
  const [first] = recent
  const last = recent.at(-1)
  if (!first || !last || last.at === first.at) return null
  const x = (last.x - first.x) / (last.at - first.at)
  const y = (last.y - first.y) / (last.at - first.at)
  return Math.hypot(x, y) < FLICK_LEAST ? null : { x, y }
}

export const glideAfter = (speed: number, ms: number): number =>
  speed * GLIDE_MS * (1 - Math.exp(-ms / GLIDE_MS))

export function createGlide() {
  let frame = 0
  return {
    stop(): boolean {
      const was = frame !== 0
      cancelAnimationFrame(frame)
      frame = 0
      return was
    },
    start(path: readonly PathPoint[], moveTo: (x: number, y: number) => void) {
      const released = performance.now()
      const speed = flickSpeed(path, released)
      if (!speed || window.matchMedia(REDUCED_MOTION).matches) return
      const step = () => {
        const ms = performance.now() - released
        moveTo(glideAfter(speed.x, ms), glideAfter(speed.y, ms))
        frame = ms < GLIDE_REST_MS ? requestAnimationFrame(step) : 0
      }
      frame = requestAnimationFrame(step)
    },
  }
}
