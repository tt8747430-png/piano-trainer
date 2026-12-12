import { useTranslation } from 'react-i18next'
import { usePieces } from '@/entities/piece'
import { selectPlayback, useSettings } from '@/entities/settings'
import type { Performance } from '@/shared/lib/arrangement'
import { secondsAt } from '@/shared/lib/schedule'
import { clockTime } from '../model/clock-time'
import { useEditorState } from '../model/editor-context'

const SECOND = 1000

export function CaretClock({
  performance,
  pieceId,
}: {
  performance: Performance
  pieceId: string
}) {
  const { t } = useTranslation('editor')
  const tempo = useEditorState((state) => state.draft.tempo)
  const caret = useEditorState((state) => state.caret)
  const rubato = useSettings((state) => selectPlayback(state).rubato)
  const live = usePieces((state) => state.liveTempo?.[pieceId])
  const played = live?.on ? { ...performance, liveTempo: live.beats } : performance
  const time = clockTime(Math.round(secondsAt(played, caret, { tempo, rubato }) * SECOND))
  return (
    <span
      aria-label={t('status.time', { time })}
      className="shrink-0 text-sm text-muted-foreground tabular-nums"
    >
      {time}
    </span>
  )
}
