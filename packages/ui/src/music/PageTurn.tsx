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
  const following = use(PageFollowContext)
  const layer = useRef<HTMLDivElement>(null)
  const strip = useRef<HTMLDivElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const [turner, setTurner] = useState<PageTurner | null>(null)

  useEffect(() => {
    const element = view.current
    if (!element || !layer.current || !strip.current || !stage.current) return
    const made = createPageTurner(
      element,
      { layer: layer.current, strip: strip.current, stage: stage.current },
      following,
      move,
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
  }, [move, view, following])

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
        <div
          ref={strip}
          className="absolute inset-x-0 overflow-clip bg-card text-foreground data-[at=foot]:bottom-0 data-[at=foot]:line-t data-[at=head]:top-0 data-[at=head]:line-b"
        >
          <div ref={stage} />
          <span className="absolute top-2 right-3 rounded-control bg-muted px-2 py-1 text-sm font-medium text-foreground">
            {t('sheet.follow.next')}
          </span>
        </div>
      </div>
    </PageTurnContext>
  )
}
