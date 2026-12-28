import { useMemo, type ReactNode } from 'react'
import { useSameWhileEqual } from '../../use-same-while-equal'
import { ScoreLookContext, useScoreLook, type ScoreLook } from './score-look'

export function ScoreLookShown({
  look,
  children,
}: {
  look: Partial<ScoreLook>
  children: ReactNode
}) {
  const given = { ...useScoreLook(), ...look }
  const { font, chordPlace, tempo, hiddenMarks, answers } = given
  const notation = useSameWhileEqual(given.notation)
  const text = useSameWhileEqual(given.text)
  const chordPrint = useSameWhileEqual(given.chordPrint)
  const barNumbers = useSameWhileEqual(given.barNumbers)
  const translatedVerses = useSameWhileEqual(given.translatedVerses)
  const moves = useSameWhileEqual(given.moves)
  const ranges = useSameWhileEqual(given.ranges)
  const shown = useMemo<ScoreLook>(
    () => ({
      font,
      notation,
      text,
      chordPrint,
      chordPlace,
      tempo,
      barNumbers,
      translatedVerses,
      moves,
      ranges,
      hiddenMarks,
      answers,
    }),
    [
      font,
      notation,
      text,
      chordPrint,
      chordPlace,
      tempo,
      barNumbers,
      translatedVerses,
      moves,
      ranges,
      hiddenMarks,
      answers,
    ],
  )
  return <ScoreLookContext value={shown}>{children}</ScoreLookContext>
}
