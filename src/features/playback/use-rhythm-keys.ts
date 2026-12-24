import { useEffect, useEffectEvent } from 'react'

const TAP_KEYS: ReadonlySet<string> = new Set([' ', 'Enter'])

const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))

export const isRhythmKey = (event: KeyboardEvent): boolean =>
  TAP_KEYS.has(event.key) &&
  !event.ctrlKey &&
  !event.metaKey &&
  !event.altKey &&
  !event.shiftKey &&
  !typing(event.target)

export function useRhythmKeys(active: boolean, onTap: (pageTime: number) => void): void {
  const tapped = useEffectEvent(onTap)
  useEffect(() => {
    if (!active) return
    const down = (event: KeyboardEvent) => {
      if (!isRhythmKey(event)) return
      event.preventDefault()
      event.stopImmediatePropagation()
      if (!event.repeat) tapped(event.timeStamp)
    }
    const up = (event: KeyboardEvent) => {
      if (!isRhythmKey(event)) return
      event.preventDefault()
      event.stopImmediatePropagation()
    }
    window.addEventListener('keydown', down, true)
    window.addEventListener('keyup', up, true)
    return () => {
      window.removeEventListener('keydown', down, true)
      window.removeEventListener('keyup', up, true)
    }
  }, [active])
}
