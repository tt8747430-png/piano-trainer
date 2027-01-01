import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent,
} from 'react'

const FIRST_AFTER_MS = 400

export function useHoldToRepeat(run: () => void, everyMs: number, ended: boolean) {
  const [held, setHeld] = useState(false)
  const repeated = useRef(false)
  const again = useEffectEvent(() => {
    repeated.current = true
    run()
  })
  if (held && ended) setHeld(false)
  useEffect(() => {
    if (!held) return
    let timer = setTimeout(function next() {
      again()
      timer = setTimeout(next, everyMs)
    }, FIRST_AFTER_MS)
    return () => clearTimeout(timer)
  }, [held, everyMs])
  const release = () => setHeld(false)
  return {
    onPointerDown: ({ button }: PointerEvent) => {
      repeated.current = false
      if (button === 0) setHeld(true)
    },
    onPointerUp: release,
    onPointerCancel: release,
    onPointerLeave: release,
    onClick: ({ detail }: MouseEvent) => {
      const byKeyboard = detail === 0
      if (byKeyboard || !repeated.current) run()
      repeated.current = false
    },
  }
}
