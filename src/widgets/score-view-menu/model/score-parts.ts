export const SHEET_PARTS = [
  'chordNames',
  'positions',
  'lyrics',
  'fingers',
  'noteNames',
  'noteColours',
  'shapeNotes',
  'voiceColours',
  'annotations',
  'outOfRange',
  'transposing',
  'hearNotes',
  'hearChord',
  'hearFixed',
] as const
export type SheetPart = (typeof SHEET_PARTS)[number]

export const PRINTED_PARTS = [
  'chordNames',
  'lyrics',
  'fingers',
] as const satisfies readonly SheetPart[]

export const EDITING_PARTS = ['outOfRange', 'transposing'] as const satisfies readonly SheetPart[]

export const HEARING_PARTS = [
  'hearNotes',
  'hearChord',
  'hearFixed',
] as const satisfies readonly SheetPart[]
