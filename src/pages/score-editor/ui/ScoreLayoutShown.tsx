import type { ReactNode } from 'react'
import { fullLayout, notationStyleOf, type PieceLayout } from '@/entities/piece'
import { PageTextStyle } from '@/shared/ui'
import {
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
  children,
}: {
  layout: PieceLayout | undefined
  children: ReactNode
}) {
  const full = fullLayout(layout)
  return (
    <PageTextStyle value={full.text}>
      <MusicFontShown value={full.font}>
        <NotationStyleShown value={notationStyleOf(layout)}>
          <ChordPrintStyle value={full.chordPrint}>
            <LabelShiftsShown value={layout?.labelShifts ?? NO_LABEL_SHIFTS}>
              <ChordsBetween value={full.chordPlace === 'between'}>
                <TempoLookShown value={full.tempoLook}>
                  <TranslatedVerses value={full.translations}>{children}</TranslatedVerses>
                </TempoLookShown>
              </ChordsBetween>
            </LabelShiftsShown>
          </ChordPrintStyle>
        </NotationStyleShown>
      </MusicFontShown>
    </PageTextStyle>
  )
}
