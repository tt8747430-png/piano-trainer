import type { TextStyles } from '@piano/music/notation'
import { ScoreLookShown, type ScoreLook } from '@piano/ui/score'
import type { ReactNode } from 'react'
import {
  fullLayout,
  notationStyleOf,
  type LayoutFormat,
  type NotationRules,
} from '@/entities/piece'
import { StaffNamesShown } from './use-system-names'

export function ScoreLayoutShown({
  layout,
  notation,
  styles,
  children,
}: {
  layout: LayoutFormat | undefined
  notation: NotationRules | undefined
  styles: TextStyles | undefined
  children: ReactNode
}) {
  const full = fullLayout(layout)
  const look: Partial<ScoreLook> = {
    font: full.font,
    notation: notationStyleOf(notation, layout),
    text: [styles, full.styles],
    chordPrint: full.chordPrint,
    chordPlace: full.chordPlace,
    capo: full.capo > 0 ? { fret: full.capo, place: full.capoPlace } : undefined,
    tempo: full.tempoLook,
    barNumbers: { numbering: full.barNumbers, frame: full.barNumberFrame },
    moves: layout?.moves ?? {},
    answers: full.answers,
  }
  return (
    <ScoreLookShown look={look}>
      <StaffNamesShown value={layout?.staffNames}>{children}</StaffNamesShown>
    </ScoreLookShown>
  )
}
