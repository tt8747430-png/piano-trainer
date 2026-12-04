import { useMemo } from 'react'
import type { Performance } from '@/shared/lib/arrangement'
import {
  annotate,
  notate,
  type ScoreAnnotation,
  type StaffId,
  type StaffLabels,
} from '@/shared/lib/notation'
import { useStaffLabels } from '@/shared/ui/score'
import { playedMusic } from '../model/played-music'

const NO_MARKS: readonly ScoreAnnotation[] = []
const NO_LABELS: StaffLabels = {}

export function useSheetScore(
  performance: Performance,
  {
    lyrics,
    piano,
    hidden,
  }: { readonly lyrics: boolean; readonly piano: boolean; readonly hidden: readonly StaffId[] },
  staffNames: readonly (string | undefined)[],
  marks: readonly ScoreAnnotation[] = NO_MARKS,
) {
  const written = useMemo(
    () => annotate(notate(playedMusic(performance, { lyrics, piano })), marks),
    [performance, lyrics, piano, marks],
  )
  const { score, tempos } = useMemo(
    () => ({
      score: { ...written, measures: written.measures.map(({ tempo: _, ...measure }) => measure) },
      tempos: written.measures.map((measure) => measure.tempo),
    }),
    [written],
  )
  const staves = useMemo(() => {
    const kept = score.staves.filter((staff) => !hidden.includes(staff))
    return kept.length > 0 ? kept : score.staves
  }, [score, hidden])
  const named = useStaffLabels(
    staves,
    staffNames.map((text) => (text === undefined ? undefined : { text })),
  )
  const labels = score.plain ? NO_LABELS : named
  return { score, tempos, staves, labels }
}
