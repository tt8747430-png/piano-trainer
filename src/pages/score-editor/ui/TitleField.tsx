import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, followPointer } from '@/shared/lib'
import { TITLE_MAX } from '@/entities/piece'
import {
  hasCredits,
  InlineText,
  LINES_HEAD,
  PageCredits,
  SheetCredits,
  SheetTitle,
  type CreditEdit,
  type TitlePlace,
} from '@/shared/ui'
import { CREDITS_SHIFT, HEAD_STEP, TITLE_SHIFT } from '@/shared/ui/score'
import { useEditorState, useScoreEditorContext } from '../model/editor-context'
import { shiftedLayout } from '../model/shifted-layout'

const DRAG_FROM = 8

const swallowClick = () =>
  window.addEventListener('click', (click) => click.stopPropagation(), {
    capture: true,
    once: true,
  })

function useHeadGrab(): (key: string) => (event: PointerEvent<HTMLElement>) => void {
  const { actions } = useScoreEditorContext()
  const layout = useEditorState((state) => state.draft.layout)
  return (key) => (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    const element = event.currentTarget
    const zoom =
      element.offsetWidth > 0 ? element.getBoundingClientRect().width / element.offsetWidth : 1
    const start = layout?.labelShifts?.[key]?.y ?? 0
    const x = event.clientX
    const y = event.clientY
    let held = false
    let at = start
    followPointer(
      (moved) => {
        if (!held && Math.hypot(moved.clientX - x, moved.clientY - y) < DRAG_FROM) return
        const next = Math.round(start + (moved.clientY - y) / zoom / HEAD_STEP)
        if (next === at && held) return
        actions.dispatch({
          type: 'layout',
          layout: shiftedLayout(layout, key, 0, next),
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
  const credits = useEditorState((state) => state.draft.header)
  const example = meta.kind === 'example'
  const headGrab = useHeadGrab()
  const rename = (title: string) => {
    if (title) actions.dispatch({ type: 'credits', title, header: {} })
  }
  const edit: CreditEdit = (field, text) =>
    actions.dispatch({
      type: 'credits',
      title: '',
      header: field === 'both' ? { lyricist: text, composer: text } : { [field]: text },
    })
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
  if (place === 'across') return <SheetTitle title={meta.title} place={place} />
  const grab = example ? undefined : headGrab
  return (
    <div className={cn('text-center', place === 'lines' && LINES_HEAD)}>
      <div data-slot="title-target" onPointerDown={grab?.(TITLE_SHIFT)}>
        <SheetTitle title={meta.title} place={place}>
          {name}
        </SheetTitle>
      </div>
      {!hasCredits(credits) ? null : (
        <div data-slot="credits-target" onPointerDown={grab?.(CREDITS_SHIFT)}>
          {place === 'page' || place === 'phone' ? (
            <PageCredits credits={credits} phone={place === 'phone'} edit={shown} />
          ) : (
            <SheetCredits credits={credits} edit={shown} />
          )}
        </div>
      )}
    </div>
  )
}
