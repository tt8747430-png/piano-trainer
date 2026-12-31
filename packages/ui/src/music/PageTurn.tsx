import { use, useEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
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
  const { t } = useTranslation('music')
  const follow = use(PageFollowContext)
  const layer = useRef<HTMLDivElement>(null)
  const slip = useRef<HTMLDivElement>(null)
  const paper = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [turner, setTurner] = useState<PageTurner | null>(null)

  useEffect(() => {
    const element = view.current
    if (!element || !layer.current || !slip.current) return
    if (!paper.current || !stage.current) return
    const made = createPageTurner(
      element,
      {
        layer: layer.current,
        slip: slip.current,
        paper: paper.current,
        stage: stage.current,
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
            <span className="absolute top-2 right-3 rounded-control bg-play px-2 py-1 text-sm font-medium text-play-foreground">
              {t('sheet.follow.next')}
            </span>
          </div>
          <div className="absolute right-0 bottom-0 bg-play group-data-[at=above]/slip:h-1 group-data-[at=above]/slip:w-full group-data-[at=start]/slip:h-full group-data-[at=start]/slip:w-1" />
        </div>
      </div>
    </PageTurnContext>
  )
}
