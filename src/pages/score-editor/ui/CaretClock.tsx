import { useTranslation } from 'react-i18next'
import { notesOf } from '@/features/score-editor'
import { TICKS_PER_BEAT } from '@/shared/lib/music'
import { clockTime } from '../model/clock-time'
import { useEditorState } from '../model/editor-context'

const MINUTE = 60000

export function CaretClock() {
  const { t } = useTranslation('editor')
  const ms = useEditorState((state) => {
    const marked =
      state.layer === 'chords'
        ? []
        : notesOf(state.draft, state.layer).filter(
            (n) => n.marks?.tempo !== undefined && n.startTick < state.caret,
          )
    let at = 0
    let bpm = state.draft.tempo
    let total = 0
    for (const n of marked) {
      total += ((n.startTick - at) / TICKS_PER_BEAT) * (MINUTE / bpm)
      at = n.startTick
      bpm = n.marks?.tempo ?? bpm
    }
    return Math.round(total + ((state.caret - at) / TICKS_PER_BEAT) * (MINUTE / bpm))
  })
  const time = clockTime(ms)
  return (
    <span
      aria-label={t('status.time', { time })}
      className="shrink-0 text-sm text-muted-foreground tabular-nums"
    >
      {time}
    </span>
  )
}
