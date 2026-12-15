const IMPACT = 16
const STEP = 8
const DONE = 15
const STEP_GAP = 40

const vibrate = (ms: number) => {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function')
    navigator.vibrate(ms)
}

let lastStep = 0

export function impact(): void {
  vibrate(IMPACT)
}

export function stepTick(now: number = Date.now()): void {
  if (now - lastStep < STEP_GAP) return
  lastStep = now
  vibrate(STEP)
}

export function doneTick(): void {
  vibrate(DONE)
}
