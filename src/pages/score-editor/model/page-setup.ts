import { fullLayout, NOTE_SPACING, pageMm, type LastLine, type PieceLayout } from '@/entities/piece'

const STRETCH_PAST: Readonly<Record<LastLine, number>> = { never: 1, pastHalf: 0.5, always: 0 }
import { titleScale, wordScale } from '@/shared/lib'
import type { PageSetup } from '@/shared/ui/score'

const MM_PER_CM = 10

export function pageSetup(layout: PieceLayout | undefined): PageSetup {
  const full = fullLayout(layout)
  const { width, height } = pageMm(layout)
  return {
    width,
    height,
    margins: {
      top: full.margins.top * MM_PER_CM,
      bottom: full.margins.bottom * MM_PER_CM,
      left: full.margins.left * MM_PER_CM,
      right: full.margins.right * MM_PER_CM,
    },
    staffMm: full.staffSize,
    staffSpace: full.staffSpace,
    systemSpace: full.systemSpace,
    noteSpacing: (full.noteSpacing - NOTE_SPACING.min) / (NOTE_SPACING.max - NOTE_SPACING.min),
    measureNumbers: full.measureNumbers,
    hideEmpty: full.hideEmpty,
    stretchLastPast: STRETCH_PAST[full.lastLine],
    pageNumbers: full.pageNumbers === 'fromSecond',
    chordPrint: full.chordPrint,
    style: {
      beams: full.beams,
      tupletNumber: full.tupletNumber,
      tupletBracket: full.tupletBracket,
    },
    words: wordScale(full.text),
    title: titleScale(full.text),
    font: full.font,
    systemBars: full.barsPerLine ?? undefined,
  }
}
