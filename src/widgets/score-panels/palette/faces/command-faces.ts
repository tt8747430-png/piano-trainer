import { PALETTE_CATEGORIES, type CommandId, type PaletteCategory } from '@/features/edit-score'
import { BAR_FACES, REPEAT_FACES } from './bar-faces'
import type { KeyFace } from './key-face'
import { CLEF_FACES, HOLD_FACES, KEY_FACES, TEMPO_FACES, TIME_FACES } from './field-faces'
import { DYNAMIC_FACES, LINE_FACES, ORNAMENT_FACES } from './line-faces'
import { ARTICULATION_FACES, TECHNIQUE_FACES } from './mark-faces'
import { NOTE_FACES } from './note-faces'
import { PITCH_FACES } from './pitch-faces'
import { TEXT_FACES } from './text-faces'

const FACES_IN = {
  notes: NOTE_FACES,
  pitch: PITCH_FACES,
  articulations: ARTICULATION_FACES,
  clef: CLEF_FACES,
  key: KEY_FACES,
  time: TIME_FACES,
  tempo: TEMPO_FACES,
  dynamics: DYNAMIC_FACES,
  ornaments: ORNAMENT_FACES,
  repeats: REPEAT_FACES,
  bars: BAR_FACES,
  holds: HOLD_FACES,
  techniques: TECHNIQUE_FACES,
  lines: LINE_FACES,
  text: TEXT_FACES,
} as const satisfies Partial<Record<PaletteCategory, Partial<Readonly<Record<CommandId, KeyFace>>>>>

const COMMAND_FACES = {
  ...FACES_IN.notes,
  ...FACES_IN.pitch,
  ...FACES_IN.articulations,
  ...FACES_IN.clef,
  ...FACES_IN.key,
  ...FACES_IN.time,
  ...FACES_IN.tempo,
  ...FACES_IN.dynamics,
  ...FACES_IN.ornaments,
  ...FACES_IN.repeats,
  ...FACES_IN.bars,
  ...FACES_IN.holds,
  ...FACES_IN.techniques,
  ...FACES_IN.lines,
  ...FACES_IN.text,
}

export type PaletteCommand = keyof typeof COMMAND_FACES

export const faceOf = (command: PaletteCommand): KeyFace => COMMAND_FACES[command]

export const isPaletteCommand = (id: string): id is PaletteCommand =>
  Object.hasOwn(COMMAND_FACES, id)

const ANY_FACES_IN: Partial<Record<PaletteCategory, object>> = FACES_IN

export const categoryOf = (command: PaletteCommand): PaletteCategory =>
  PALETTE_CATEGORIES.find((category) => Object.hasOwn(ANY_FACES_IN[category] ?? {}, command)) ??
  'notes'
