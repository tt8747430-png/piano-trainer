import type { FieldKind } from '@/features/edit-score'
import { cn } from '@piano/ui/lib'
import { SERIF_SIGN } from './palette-keys'

export type FieldKey = Exclude<FieldKind, 'section'>

export const FIELD_FACES = {
  lyrics: { sign: 'la', face: cn(SERIF_SIGN, 'italic') },
  chord: { sign: 'C⁷', face: SERIF_SIGN },
  fingering: { sign: '1', face: SERIF_SIGN },
  dynamic: { sign: 'f…', face: cn(SERIF_SIGN, 'font-semibold italic') },
  text: { sign: 'Aa', face: 'text-lg font-semibold leading-none' },
  figures: { sign: '⁶₄', face: cn(SERIF_SIGN, 'text-lg leading-none') },
  tempo: { sign: '♩=…', face: SERIF_SIGN },
  key: { sign: 'K…', face: SERIF_SIGN },
  time: { sign: '4/…', face: SERIF_SIGN },
  techniques: { sign: 'ped…', face: cn(SERIF_SIGN, 'italic') },
  ornaments: { sign: 'tr…', face: SERIF_SIGN },
  repeats: { sign: 'D.C.…', face: SERIF_SIGN },
  tuplet: { sign: '5:3…', face: SERIF_SIGN },
  clef: { sign: '𝄞…', face: SERIF_SIGN },
  holds: { sign: '𝄐…', face: SERIF_SIGN },
  bars: { sign: '+4…', face: SERIF_SIGN },
  interval: { sign: '+3…', face: SERIF_SIGN },
  moveBy: { sign: '→…', face: SERIF_SIGN },
} as const satisfies Readonly<Record<FieldKey, { sign: string; face: string }>>
