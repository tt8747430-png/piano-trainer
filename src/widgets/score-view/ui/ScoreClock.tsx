import { clockTime } from '@/shared/lib'
import { useTranslation } from 'react-i18next'
import { usePieces } from '@/entities/piece'
import { selectPlayback, useSettings } from '@/entities/settings'
import type { Performance } from '@piano/music/arrangement'
import { secondsAt } from '@/shared/lib/schedule'
import { useEditorState, useScoreEditorContext } from '@/features/edit-score'
import { withLiveTempo } from '@/features/playback'
import { useHeardPlayhead } from '../model/use-heard-playhead'

const SECOND = 1000

export function ScoreClock({
  performance,
  pieceId,
}: {
  performance: Performance
  pieceId: string
}) {
  const { t } = useTranslation('editor')
  const tempo = useEditorState((state) => state.draft.tempo)
  const caret = useEditorState((state) => state.caret)
  const { heard } = useScoreEditorContext()
  const playhead = useHeardPlayhead(heard)
  const at = heard && playhead ? playhead.tick : caret
  const rubato = useSettings((state) => selectPlayback(state).rubato)
  const live = usePieces((state) => state.liveTempo?.[pieceId])
  const played = withLiveTempo(
    performance,
    live,
    performance.bars.map((bar) => bar.startTick),
  )
  const time = clockTime(Math.round(secondsAt(played, at, { tempo, rubato }) * SECOND))
  return (
    <span
      aria-label={t('status.time', { time })}
      className="shrink-0 text-sm text-muted-foreground tabular-nums"
    >
      {time}
    </span>
  )
}
