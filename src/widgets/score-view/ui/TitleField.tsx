import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { swallowClick, zoomOf } from '@/shared/lib'
import { flowOf, sheetHeader, TITLE_MAX, useSaidHeader } from '@/entities/piece'
import {
  hasCredits,
  LINES_HEAD,
  PageCredits,
  SheetCredits,
  SheetTitle,
  type CreditEdit,
  type TitlePlace,
} from '@/shared/ui'
import { InlineText } from '@piano/ui'
import { HEAD_STEP } from '@/shared/ui/score'
import { CREDITS_REF, moveOf, TEXT, TITLE_REF } from '@/shared/lib/notation'
import { NO_OFFSET } from '@/shared/lib/music'
import { useEditorState, useScoreEditorContext, movedLayout } from '@/features/edit-score'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'

const DRAG_FROM = 8

function useHeadGrab(): (ref: string) => (event: PointerEvent<HTMLElement>) => void {
  const drag = useScoreDrag()
  const { actions } = useScoreEditorContext()
  const layout = useEditorState((state) => state.draft.layouts.score)
  return (ref) => (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (leftToScroll(event, false)) return
    const zoom = zoomOf(event.currentTarget)
    const start = moveOf(layout?.moves, ref, TEXT) ?? NO_OFFSET
    const x = event.clientX
    const y = event.clientY
    let held = false
    let at = start
    drag(
      event,
      (moved) => {
        if (!held && Math.hypot(moved.clientX - x, moved.clientY - y) < DRAG_FROM) return
        const next = {
          x: Math.round(start.x + (moved.clientX - x) / zoom / HEAD_STEP),
          y: Math.round(start.y - (moved.clientY - y) / zoom / HEAD_STEP),
        }
        if (next.x === at.x && next.y === at.y && held) return
        actions.dispatch({
          type: 'layout',
          layout: movedLayout(layout, ref, TEXT, next),
          joins: held,
        })
        held = true
        at = next
      },
      () => {
        if (held) swallowClick()
      },
    )
  }
}

export function TitleField({ place }: { place: TitlePlace }) {
  const { t } = useTranslation('editor')
  const { meta, actions } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const credits = sheetHeader(draft, useSaidHeader(draft.header))
  const example = meta.kind === 'example'
  const headGrab = useHeadGrab()
  const rename = (title: string) => {
    if (title) actions.dispatch({ type: 'credits', title, header: {} })
  }
  const edit: CreditEdit = (field, text) => {
    if (field === 'movement')
      return actions.dispatch({
        type: 'movement',
        edit: { kind: 'rename', id: flowOf(draft).id, title: text },
      })
    actions.dispatch({
      type: 'credits',
      title: '',
      header: field === 'both' ? { lyricist: text, composer: text } : { [field]: text },
    })
  }
  const shown = example ? undefined : edit
  const name = example ? (
    meta.title
  ) : (
    <InlineText
      value={meta.title}
      label={t('scoreSettings.names.title')}
      max={TITLE_MAX}
      onCommit={rename}
      className="inline-block max-w-full text-balance wrap-break-word"
    />
  )
  const grab = example ? undefined : headGrab
  const paged = place === 'page' || place === 'phone'
  return (
    <div className={cn('text-center', place === 'lines' && LINES_HEAD)}>
      <div data-slot="title-target" onPointerDown={grab?.(TITLE_REF)}>
        <SheetTitle title={meta.title} place={place}>
          {name}
        </SheetTitle>
      </div>
      {hasCredits(credits) || (paged && !example) ? (
        <div data-slot="credits-target" onPointerDown={grab?.(CREDITS_REF)}>
          {paged ? (
            <PageCredits
              credits={credits ?? {}}
              phone={place === 'phone'}
              edit={shown}
              empty={{
                lyricist: t('scoreSettings.names.lyricist'),
                composer: t('scoreSettings.names.composer'),
              }}
            />
          ) : (
            <SheetCredits credits={credits ?? {}} edit={shown} />
          )}
        </div>
      ) : null}
    </div>
  )
}
