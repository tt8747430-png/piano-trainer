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

const CAPO_LINE = 1.15

export const capoLine = (px: number): number => px * CAPO_LINE

export const capoRoom = (size: number): number => Math.ceil(capoLine(CHORD_PX * size))

export interface AddedToRow {
  readonly diagrams: boolean
  readonly capo: boolean
}

const addedRoom = ({ diagrams, capo }: AddedToRow, size: number): number =>
  (diagrams ? DIAGRAM_ROOM : 0) + (capo ? capoRoom(size) : 0)

export const labelRow = (
  chordSymbols: boolean,
  scale = 1,
  print = false,
  added: AddedToRow = { diagrams: false, capo: false },
) =>
  Math.round((chordSymbols ? CHORD_ROW : NUMBER_ROW) * labelScale(scale, print)) +
  (chordSymbols ? addedRoom(added, labelScale(scale, print)) : 0)
