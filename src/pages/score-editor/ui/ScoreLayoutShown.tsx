import type { ReactNode } from 'react'
import {
  fullLayout,
  notationStyleOf,
  type LayoutFormat,
  type LayoutKind,
  type NotationRules,
} from '@/entities/piece'
import { PageStyles } from '@/shared/ui'
import type { TextStyles } from '@/shared/lib/notation'
import {
  AnswersHidden,
  ChordPrintStyle,
  ChordsBetween,
  LabelShiftsShown,
  MusicFontShown,
  NO_LABEL_SHIFTS,
  NotationStyleShown,
  TempoLookShown,
  TranslatedVerses,
} from '@/shared/ui/score'

export function ScoreLayoutShown({
  layout,
  notation,
  styles,
  kind = 'score',
  children,
}: {
  layout: LayoutFormat | undefined
  notation: NotationRules
  styles: TextStyles | undefined
  kind?: LayoutKind
  children: ReactNode
}) {
  const full = fullLayout(layout, kind)
  return (
    <PageStyles value={[styles, full.styles]}>
      <MusicFontShown value={full.font}>
        <NotationStyleShown value={notationStyleOf(notation, layout)}>
          <ChordPrintStyle value={full.chordPrint}>
            <LabelShiftsShown value={layout?.labelShifts ?? NO_LABEL_SHIFTS}>
              <ChordsBetween value={full.chordPlace === 'between'}>
                <TempoLookShown value={full.tempoLook}>
                  <AnswersHidden value={full.answers === 'hidden'}>
                    <TranslatedVerses value={full.translations}>{children}</TranslatedVerses>
                  </AnswersHidden>
                </TempoLookShown>
              </ChordsBetween>
            </LabelShiftsShown>
          </ChordPrintStyle>
        </NotationStyleShown>
      </MusicFontShown>
    </PageStyles>
  )
}
