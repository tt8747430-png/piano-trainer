import type { SheetField } from '@/widgets/score-view'
import { cn } from '@/shared/lib'
import type { Tool } from '../model/shortcuts'
import { SERIF_SIGN } from './palette-keys'

export type FieldKind = Exclude<SheetField['kind'], 'section'>

export const FIELD_KEYS = {
  lyrics: { label: 'lyrics.label', sign: 'la', face: cn(SERIF_SIGN, 'italic'), tool: 'lyrics' },
  chord: { label: 'chord.symbol', sign: 'C⁷', face: SERIF_SIGN, tool: 'chord' },
  fingering: { label: 'fingering', sign: '1', face: SERIF_SIGN, tool: 'fingering' },
  dynamic: {
    label: 'words.dynamic',
    sign: 'f…',
    face: cn(SERIF_SIGN, 'font-semibold italic'),
    tool: 'dynamic',
  },
  text: {
    label: 'words.text',
    sign: 'Aa',
    face: 'text-lg font-semibold leading-none',
    tool: 'annotation',
  },
  figures: {
    label: 'words.figures',
    sign: '⁶₄',
    face: cn(SERIF_SIGN, 'text-lg leading-none'),
    tool: 'figures',
  },
  tempo: { label: 'typed.tempo', sign: '♩=…', face: SERIF_SIGN, tool: 'typeTempo' },
  key: { label: 'typed.key', sign: 'K…', face: SERIF_SIGN, tool: 'typeKey' },
  time: { label: 'typed.time', sign: '4/…', face: SERIF_SIGN, tool: 'typeTime' },
  techniques: {
    label: 'typed.techniques',
    sign: 'ped…',
    face: cn(SERIF_SIGN, 'italic'),
    tool: 'typeTechniques',
  },
  ornaments: { label: 'typed.ornaments', sign: 'tr…', face: SERIF_SIGN, tool: 'typeOrnaments' },
  repeats: { label: 'typed.repeats', sign: 'D.C.…', face: SERIF_SIGN, tool: 'typeRepeats' },
  tuplet: { label: 'typed.tuplet', sign: '5:3…', face: SERIF_SIGN, tool: 'typeTuplet' },
  clef: { label: 'typed.clef', sign: '𝄞…', face: SERIF_SIGN, tool: 'typeClef' },
  holds: { label: 'typed.holds', sign: '𝄐…', face: SERIF_SIGN, tool: 'typeHolds' },
  bars: { label: 'typed.bars', sign: '+4…', face: SERIF_SIGN, tool: 'typeBars' },
  interval: { label: 'typed.interval', sign: '+3…', face: SERIF_SIGN, tool: 'typeInterval' },
  moveBy: { label: 'typed.moveBy', sign: '→…', face: SERIF_SIGN, tool: 'typeMoveBy' },
} as const satisfies Readonly<
  Record<FieldKind, { label: string; sign: string; face: string; tool: Tool }>
>
