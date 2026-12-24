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
  MusicFontShown,
  MovesShown,
  NO_MOVES,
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
  notation: NotationRules | undefined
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
            <MovesShown value={layout?.moves ?? NO_MOVES}>
              <ChordsBetween value={full.chordPlace === 'between'}>
                <TempoLookShown value={full.tempoLook}>
                  <AnswersHidden value={full.answers === 'hidden'}>
                    <TranslatedVerses value={full.translations}>{children}</TranslatedVerses>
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
