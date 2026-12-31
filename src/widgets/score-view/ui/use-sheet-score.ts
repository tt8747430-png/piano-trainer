import { use, useMemo } from 'react'
import { sungName, usePrintedNames } from '@/entities/piece'
import type { Performance } from '@piano/music/arrangement'
import {
  annotate,
  namedStaves,
  notate,
  singleStaff,
  staffPlace,
  type NotationLayout,
  type ScoreAnnotation,
  type StaffId,
  type StaffLabels,
} from '@piano/music/notation'
import { useStaffLabels } from '@piano/ui/score'
import { StaffNamesShown, useSystemNames } from './use-system-names'
import { playedMusic } from '../model/played-music'

const NO_MARKS: readonly ScoreAnnotation[] = []
const WHOLE_SCORE: NotationLayout = {}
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
  laidOut: NotationLayout = WHOLE_SCORE,
) {
  const written = useMemo(
    () => annotate(notate(playedMusic(performance, { lyrics, piano }), laidOut), marks),
    [performance, lyrics, piano, marks, laidOut],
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
  const together = useMemo(
    () =>
      staffNames.map((name, place) => {
        const others = score.condensed?.[singleStaff(place)]
        if (!others) return sungName(name, laidOut.voices?.[singleStaff(place)])
        const texts = [name, ...others.map((staff) => staffNames[staffPlace(staff)])]
        const known = texts.filter((text) => text !== undefined)
        return known.length > 0 ? known.join(', ') : name
      }),
    [staffNames, score.condensed, laidOut.voices],
  )
  const named = useStaffLabels(
    namedStaves(score, staves),
    usePrintedNames(together),
    laidOut.pianoName,
  )
  const labels = score.plain ? NO_LABELS : named
  const systemNames = useSystemNames(labels, use(StaffNamesShown))
  return { score, tempos, staves, labels, systemNames }
}
