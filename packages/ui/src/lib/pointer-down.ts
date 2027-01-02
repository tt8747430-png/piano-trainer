const down = new Set<number>()
const waiting = new Set<() => void>()

function lifted() {
  if (down.size > 0) return
  for (const listener of waiting) listener()
}

if (typeof window !== 'undefined') {
  const quietly = { capture: true, passive: true }
  const lift = ({ pointerId }: PointerEvent) => {
    if (down.delete(pointerId)) lifted()
  }
  window.addEventListener('pointerdown', ({ pointerId }) => down.add(pointerId), quietly)
  window.addEventListener('pointerup', lift, quietly)
  window.addEventListener('pointercancel', lift, quietly)
  window.addEventListener('blur', () => {
    down.clear()
    lifted()
  })
}

export const pointerDown = (): boolean => down.size > 0

export function onPointerLifted(listener: () => void): () => void {
  waiting.add(listener)
  return () => {
    waiting.delete(listener)
  }
}
