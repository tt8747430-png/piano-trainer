import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { swallowClick, zoomOf } from '@piano/ui/lib'
import { flowOf, sheetHeader, TITLE_MAX, useSaidHeader } from '@/entities/piece'
import { HEAD_STEP } from '@piano/ui/score'
import { moveOf, TEXT } from '@piano/music/notation'
import { NO_OFFSET } from '@piano/music'
import { useEditorState, useScoreEditorContext, movedLayout } from '@/features/edit-score'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'
import { ScoreHead, type HeadField, type HeadPlace } from './ScoreHead'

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

export function EditorHead({ place }: { place: HeadPlace }) {
  const { t } = useTranslation('editor')
  const { meta, actions } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const credits = sheetHeader(draft, useSaidHeader(draft.header))
  const onGrab = useHeadGrab()
  const onCommit = (field: HeadField, text: string) => {
    if (field === 'title') {
      if (text) actions.dispatch({ type: 'credits', title: text, header: {} })
      return
    }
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
  return (
    <ScoreHead
      title={meta.title}
      place={place}
      credits={credits}
      edit={
        meta.kind === 'example'
          ? undefined
          : {
              onCommit,
              onGrab,
              titleLabel: t('scoreSettings.names.title'),
              titleMax: TITLE_MAX,
              empty: {
                lyricist: t('scoreSettings.names.lyricist'),
                composer: t('scoreSettings.names.composer'),
              },
            }
      }
    />
  )
}
