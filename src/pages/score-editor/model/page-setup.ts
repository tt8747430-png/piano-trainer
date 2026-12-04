import { fullLayout, NOTE_SPACING, pageMm, type PieceLayout } from '@/entities/piece'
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
    font: full.font,
    systemBars: full.barsPerLine ?? undefined,
  }
}
