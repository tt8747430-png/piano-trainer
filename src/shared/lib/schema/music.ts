import * as v from 'valibot'
import {
  CHORD_FAMILIES,
  CHORD_QUALITIES,
  CHORD_SIZES,
  CHURCH_MODES,
  CLEFS,
  INTERVAL_GROUPS,
  INVERSIONS,
  isAccidental,
  isMeter,
  KEY_WALKS,
  LETTERS,
  NOTE_VOICES,
  OTHER_VOICES,
  SCALE_KINDS,
  TEMPO_UNITS,
  TENSION_CHORDS,
  type Key,
  type SpelledNote,
} from '@piano/music'
import { isStaffId } from '@piano/music/notation'
import { NOTE_LINE_METERS, type WrittenVoicing } from '@/shared/lib/schedule'
import {
  isStyleHex,
  STYLE_BORDERS,
  STYLE_LAYOUTS,
  STYLE_PADDINGS,
  STYLE_PAINTS,
  STYLE_RADII,
  STYLE_SHADOWS,
  type BlockStyle,
} from '@/shared/lib/style'

export const spelledNote: v.GenericSchema<unknown, SpelledNote> = v.strictObject({
  letter: v.picklist(LETTERS),
  accidental: v.pipe(v.number(), v.guard(isAccidental)),
})

export const key: v.GenericSchema<unknown, Key> = v.strictObject({
  tonic: spelledNote,
  minor: v.boolean(),
  open: v.optional(v.literal(true)),
})

export const scaleKind = v.picklist(SCALE_KINDS)
export const chordQuality = v.picklist(CHORD_QUALITIES)
export const chordFamily = v.picklist(CHORD_FAMILIES)
export const chordSize = v.picklist(CHORD_SIZES)
export const churchMode = v.picklist(CHURCH_MODES)
export const referenceInterval = v.picklist([
  ...INTERVAL_GROUPS.simple,
  ...INTERVAL_GROUPS.compound,
])
export const tensionChord = v.picklist(TENSION_CHORDS)
export const keyWalk = v.picklist(KEY_WALKS)
export const inversion = v.picklist(INVERSIONS)
export const clef = v.picklist(CLEFS)
export const otherVoice = v.picklist(OTHER_VOICES)
export const noteVoice = v.picklist(NOTE_VOICES)
export const tempoUnit = v.picklist(TEMPO_UNITS)
export const meter = v.pipe(v.string(), v.guard(isMeter))
export const staffId = v.pipe(v.string(), v.guard(isStaffId))
export const noteLineMeter = v.picklist(NOTE_LINE_METERS)

export const writtenVoicing: v.GenericSchema<unknown, WrittenVoicing> = v.strictObject({
  symbol: v.string(),
  caption: v.optional(v.string()),
  degrees: v.optional(v.string()),
  hands: v.string(),
})

const paint = v.union([v.picklist(STYLE_PAINTS), v.pipe(v.string(), v.guard(isStyleHex))])

export const blockStyle: v.GenericSchema<unknown, BlockStyle> = v.strictObject({
  radius: v.picklist(STYLE_RADII),
  border: v.picklist(STYLE_BORDERS),
  shadow: v.picklist(STYLE_SHADOWS),
  surface: paint,
  text: paint,
  padding: v.picklist(STYLE_PADDINGS),
  layout: v.picklist(STYLE_LAYOUTS),
})
