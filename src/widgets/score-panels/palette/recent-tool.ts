import { DYNAMICS } from '@piano/music'
import type { PaletteCategory } from '@/features/edit-score'
import { categoryOf, isPaletteCommand, type PaletteCommand } from './faces/command-faces'
import {
  ARPEGGIO_MARKS,
  BOWING_MARKS,
  BREATH_MARKS,
  CAESURA_MARKS,
  dynamicFace,
  FERMATA_MARKS,
  JAZZ_ARTICULATIONS,
  markId,
  PEDAL_MARKS,
  STRAIGHT_MARK,
  TREMOLO_MARKS,
  TURN_MARKS,
  TWO_NOTE_TREMOLOS,
  type MarkFace,
} from './faces/mark-faces'

export type RecentTool = { readonly category: PaletteCategory } & (
  { readonly command: PaletteCommand } | { readonly face: MarkFace }
)

const MARKS_IN: readonly (readonly [PaletteCategory, readonly MarkFace[]])[] = [
  [
    'ornaments',
    [
      ...TREMOLO_MARKS,
      ...ARPEGGIO_MARKS,
      ...TURN_MARKS,
      ...JAZZ_ARTICULATIONS,
      ...TWO_NOTE_TREMOLOS,
    ],
  ],
  ['dynamics', DYNAMICS.map((dynamic) => dynamicFace(dynamic))],
  ['holds', [...FERMATA_MARKS, ...BREATH_MARKS, ...CAESURA_MARKS]],
  ['techniques', [...PEDAL_MARKS, ...BOWING_MARKS]],
  ['bars', [STRAIGHT_MARK]],
]

const MARK_TOOLS: ReadonlyMap<string, RecentTool> = new Map(
  MARKS_IN.flatMap(([category, faces]) =>
    faces.map((face) => [markId(face.mark), { category, face }] as const),
  ),
)

export const recentTool = (id: string): RecentTool | undefined =>
  isPaletteCommand(id) ? { category: categoryOf(id), command: id } : MARK_TOOLS.get(id)
