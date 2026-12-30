import { use, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { PageFollowContext, PageTurnContext, type PageTurner } from './page-turn'
import { createPageTurner } from './page-turner'

export function PageTurn({
  view,
  move,
  children,
}: {
  view: RefObject<HTMLElement | null>
  move?: ((line: HTMLElement, by: number) => void) | undefined
  children: ReactNode
}) {
  const follow = use(PageFollowContext)
  const layer = useRef<HTMLDivElement>(null)
  const slip = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const rest = useRef<HTMLDivElement>(null)
  const [turner, setTurner] = useState<PageTurner | null>(null)

  useEffect(() => {
    const element = view.current
    if (!element || !layer.current || !slip.current) return
    if (!paper.current || !stage.current || !rest.current) return
    const made = createPageTurner(
      element,
      {
        layer: layer.current,
        slip: slip.current,
        paper: paper.current,
        stage: stage.current,
        rest: rest.current,
      },
      move,
      follow,
    )
    setTurner(made)
    element.addEventListener('wheel', made.clear, { passive: true })
    element.addEventListener('touchmove', made.clear, { passive: true })
    window.addEventListener('resize', made.clear)
    return () => {
      element.removeEventListener('wheel', made.clear)
      element.removeEventListener('touchmove', made.clear)
      window.removeEventListener('resize', made.clear)
      made.clear()
    }
  }, [move, view, follow])

  return (
    <PageTurnContext value={turner}>
      {children}
      <div
        ref={layer}
        hidden
        inert
        aria-hidden
        data-slot="page-turn"
        className="pointer-events-none fixed z-under-dock overflow-clip"
      >
        <div ref={slip} className="group/slip absolute left-0 overflow-clip">
          <div ref={paper} className="absolute inset-0 bg-card text-foreground">
            <div ref={stage} />
            <div className="absolute inset-0 bg-ink/12" />
          </div>
          <div className="absolute inset-x-0 bottom-0 h-1 bg-play group-data-[edge=bottom]/slip:top-0 group-data-[edge=bottom]/slip:bottom-auto group-data-[edge=half]/slip:top-0 group-data-[edge=half]/slip:left-auto group-data-[edge=half]/slip:h-auto group-data-[edge=half]/slip:w-1" />
        </div>
        <div ref={rest} className="absolute inset-x-0 bottom-0 bg-ink/12">
          <div className="absolute inset-x-0 top-0 h-1 bg-play" />
        </div>
      </div>
    </PageTurnContext>
  )
}
