import { useEffect, useRef } from 'react'
import { usePageToShow } from '@/features/edit-score'
import { elementsIn, SLOT_HOOK } from '@piano/ui/lib'
import { useCanvasReveal } from '@piano/ui/music'

export function AskedPageShown() {
  const asked = usePageToShow((state) => state.asked)
  const reveal = useCanvasReveal()
  const here = useRef<HTMLSpanElement>(null)
  const shown = useRef(asked)
  useEffect(() => {
    if (asked === null || asked === shown.current) return
    const frame = requestAnimationFrame(() => {
      const desk = here.current?.parentElement ?? null
      const page = [...elementsIn(desk, SLOT_HOOK.is('sheet-page'), HTMLElement)][asked.page - 1]
      if (!page) return
      shown.current = asked
      reveal?.(page)
    })
    return () => cancelAnimationFrame(frame)
  }, [asked, reveal])
  return <span ref={here} hidden />
}
