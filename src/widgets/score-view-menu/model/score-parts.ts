export const SHEET_PARTS = [
  'chordNames',
  'positions',
  'lyrics',
  'fingers',
  'noteNames',
  'annotations',
] as const
export type SheetPart = (typeof SHEET_PARTS)[number]

export const PRINTED_PARTS = [
  'chordNames',
  'lyrics',
  'fingers',
] as const satisfies readonly SheetPart[]
