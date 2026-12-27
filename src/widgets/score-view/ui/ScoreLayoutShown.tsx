import { PageStyles } from '@piano/ui/music'
import { useMemo, type ReactNode } from 'react'
import {
  fullLayout,
  notationStyleOf,
  type LayoutFormat,
  type LayoutKind,
  type NotationRules,
} from '@/entities/piece'
import type { TextStyles } from '@piano/music/notation'
import {
  AnswersHidden,
  ChordPrintStyle,
  ChordsBetween,
  MusicFontShown,
  MovesShown,
  NO_MOVES,
  NotationStyleShown,
  BarNumbersShown,
  TempoLookShown,
  TranslatedVerses,
} from '@piano/ui/score'
import { StaffNamesShown } from './use-system-names'

export function ScoreLayoutShown({
  layout,
  notation,
  styles,
  kind = 'score',
  children,
}: {
  layout: LayoutFormat | undefined
  notation: NotationRules | undefined
  styles: TextStyles | undefined
  kind?: LayoutKind
  children: ReactNode
}) {
  const full = fullLayout(layout, kind)
  const numbers = useMemo(
    () => ({ numbering: full.barNumbers, frame: full.barNumberFrame }),
    [full.barNumbers, full.barNumberFrame],
  )
  return (
    <PageStyles value={[styles, full.styles]}>
      <MusicFontShown value={full.font}>
        <NotationStyleShown value={notationStyleOf(notation, layout)}>
          <ChordPrintStyle value={full.chordPrint}>
            <MovesShown value={layout?.moves ?? NO_MOVES}>
              <ChordsBetween value={full.chordPlace === 'between'}>
                <TempoLookShown value={full.tempoLook}>
                  <AnswersHidden value={full.answers === 'hidden'}>
                    <TranslatedVerses value={full.translations}>
                      <BarNumbersShown value={numbers}>
                        <StaffNamesShown value={layout?.staffNames}>{children}</StaffNamesShown>
                      </BarNumbersShown>
                    </TranslatedVerses>
                  </AnswersHidden>
                </TempoLookShown>
              </ChordsBetween>
            </MovesShown>
          </ChordPrintStyle>
        </NotationStyleShown>
      </MusicFontShown>
    </PageStyles>
  )
}
