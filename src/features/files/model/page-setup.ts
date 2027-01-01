import {
  fullLayout,
  notationStyleOf,
  NOTE_SPACING,
  pageMm,
  type LayoutFormat,
  type NotationRules,
  staffGapOf,
  stretchLastPast,
} from '@/entities/piece'
import type { TextStyles } from '@piano/music/notation'

import type { PageSetup } from '@piano/ui/score'

const MM_PER_CM = 10

export function pageSetup(
  layout: LayoutFormat | undefined,
  notation: NotationRules | undefined,
  songStyles?: TextStyles,
): PageSetup {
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
    staffSpace: staffGapOf(layout, true),
    systemSpace: full.systemSpace,
    systemDividers: full.systemDividers,
    noteSpacing: (full.noteSpacing - NOTE_SPACING.min) / (NOTE_SPACING.max - NOTE_SPACING.min),
    barNumbers: full.barNumbers,
    barNumberFrame: full.barNumberFrame,
    hideEmpty: full.hideEmpty,
    stretchLastPast: stretchLastPast(layout),
    barsPerSystem: full.barsPerSystem,
    chordPrint: full.chordPrint,
    tempoLook: full.tempoLook,
    style: notationStyleOf(notation, layout),
    styles: [songStyles, full.styles],
    font: full.font,
  }
}
