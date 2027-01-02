const QUIET_MS = 1500
const TOUCHES = ['pointerdown', 'pointermove', 'keydown', 'wheel', 'scroll'] as const

let touchedAt: number | null = null

function watchTouches() {
  if (touchedAt !== null) return
  touchedAt = -QUIET_MS
  for (const touch of TOUCHES)
    window.addEventListener(
      touch,
      () => {
        touchedAt = performance.now()
      },
      { capture: true, passive: true },
    )
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

const idle = () =>
  'requestIdleCallback' in window
    ? new Promise<void>((resolve) => requestIdleCallback(() => resolve()))
    : sleep(0)

export async function whenQuiet(): Promise<void> {
  watchTouches()
  for (;;) {
    const left = (touchedAt ?? 0) + QUIET_MS - performance.now()
    if (left <= 0) break
    await sleep(left)
  }
  await idle()
}
