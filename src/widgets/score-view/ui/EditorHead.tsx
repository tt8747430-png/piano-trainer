import type { PointerEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { swallowClick } from '@piano/ui/lib'
import { flowOf, sheetHeader, TITLE_MAX, useSaidHeader } from '@/entities/piece'
import { HEAD_STEP } from '@piano/ui/score'
import { moveOf, TEXT } from '@piano/music/notation'
import { NO_OFFSET } from '@piano/music'
import {
  openFormat,
  useEditorState,
  useEditorActions,
  useScoreEditorContext,
  movedLayout,
} from '@/features/edit-score'
import { leftToScroll } from '../model/tap-through'
import { useScoreDrag } from '../model/use-score-drag'
import { ScoreHead, type HeadField, type HeadPlace } from './ScoreHead'

const DRAG_FROM = 8

function useHeadGrab(): (ref: string) => (event: PointerEvent<HTMLElement>) => void {
  const drag = useScoreDrag()
  const actions = useEditorActions()
  const layout = useEditorState(openFormat)
  return (ref) => (event) => {
    if (event.button !== 0) return
    event.stopPropagation()
    if (leftToScroll(event, false)) return
    const start = moveOf(layout?.moves, ref, TEXT) ?? NO_OFFSET
    let held = false
    let at = start
    drag(event, {
      slip: DRAG_FROM,
      move: ({ dx, dy }) => {
        const next = {
          x: Math.round(start.x + dx / HEAD_STEP),
          y: Math.round(start.y - dy / HEAD_STEP),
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
      drop: () => {
        if (held) swallowClick()
      },
    })
  }
}

export function EditorHead({ place, listed = false }: { place: HeadPlace; listed?: boolean }) {
  const { t } = useTranslation('editor')
  const actions = useEditorActions()
  const { meta } = useScoreEditorContext()
  const draft = useEditorState((state) => state.draft)
  const credits = sheetHeader(draft, useSaidHeader(draft.header))
  const onGrab = useHeadGrab()
  const onCommit = (field: HeadField, text: string) => {
    if (field === 'title') return actions.dispatch({ type: 'credits', title: text, header: {} })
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
      listed={listed}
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
