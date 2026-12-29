import { useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ScreenBarContext, SCREEN_BAR_VAR, type ScreenBar } from './screen-bar'

export function ScreenBarProvider({ children }: { children: ReactNode }) {
  const [height, setHeight] = useState(0)
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    root.current?.style.setProperty(SCREEN_BAR_VAR, `${height}px`)
  }, [height])
  const bar = useMemo<ScreenBar>(() => ({ report: setHeight }), [])
  return (
    <ScreenBarContext value={bar}>
      <div ref={root} data-slot="screen-bar-root" className="contents">
        {children}
      </div>
    </ScreenBarContext>
  )
}
