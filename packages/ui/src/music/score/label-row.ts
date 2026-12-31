import { PRINT_SCALE } from '../../lib/sheet-views'
import { pageTextOf, textScale, type StyleLayers } from '@piano/music/notation'
import { DIAGRAM_ROOM } from './chord-diagrams'
import { CHORD_PX } from './row-chords'

const CHORD_ROW = 48
const NUMBER_ROW = 20
export const LABEL_INSET_PX = 4
export const LABEL_BASELINE = 1.04
const LEAST_LABELS = 0.7

const PRINT_LABELS = (2.6 * 10 * PRINT_SCALE) / 18

export const labelScale = (scale: number, print = false) =>
  print ? PRINT_LABELS : Math.max(LEAST_LABELS, Math.min(1, scale))

export const chordNamePx = (styles: StyleLayers): number =>
  CHORD_PX * PRINT_LABELS * textScale(pageTextOf(styles), 'chords')

export const labelRow = (chordSymbols: boolean, scale = 1, print = false, diagrams = false) =>
  Math.round((chordSymbols ? CHORD_ROW : NUMBER_ROW) * labelScale(scale, print)) +
  (chordSymbols && diagrams ? DIAGRAM_ROOM : 0)
