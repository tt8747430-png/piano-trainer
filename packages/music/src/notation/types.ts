import {
  type MusicOpening,
  type Accidental,
  type NoteVoice,
  type BarMarks,
  type CapoChord,
  type ChordLook,
  type Courtesy,
  type ChordRole,
  type Clef,
  type Finger,
  type FingerMarks,
  type Hand,
  type BarClefs,
  type Key,
  type Letter,
  type Meter,
  type Midi,
  type NoteLyrics,
  type NoteMarks,
  type PedalEvent,
  type SpelledNote,
  type Tick,
  type TimeSignature,
  type OtherVoice,
  type PartOffsets,
  type PartPlace,
  type PlacedRest,
  type PlacedSpan,
  type Span,
  type Crossing,
  type ExtraSide,
  type ExtraStaff,
} from '@piano/music'
import type { HeldWord } from './held-words'
import type { StaffSungLines } from './sung-lines'
import type { MarkPlaces, Moves } from './moves'

export type NoteValue = 0.5 | 1 | 2 | 4 | 8 | 16 | 32 | 64 | 128

export interface Tuplet {
  readonly num: number
  readonly numbase: number
}

export interface Duration {
  readonly value: NoteValue
  readonly dots: 0 | 1 | 2 | 3 | 4
  readonly tuplet?: Tuplet
}

export interface TimedNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly hand: Hand | 'staff'
  readonly staff?: number
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly finger?: Finger
  readonly role?: ChordRole
  readonly marks?: NoteMarks
  readonly lyrics?: NoteLyrics
  readonly voice?: OtherVoice
  readonly cross?: Crossing
  readonly courtesy?: Courtesy
}

interface Suspension {
  readonly voice?: OtherVoice
  readonly from: Tick
  readonly to: Tick
  readonly figures: string
  readonly offset?: PartOffsets
  readonly hidden?: true
  readonly answer?: true
}

export type PlacedSuspension = Suspension & PartPlace

export interface TimedMusic extends MusicOpening {
  readonly plain?: true
  readonly bars: readonly (BarMarks & {
    readonly tempo?: number
    readonly startTick: Tick
    readonly beats: number
    readonly split?: true
    readonly key?: Key
    readonly meter?: Meter
    readonly grouping?: readonly number[]
    readonly clefs?: BarClefs
    readonly timeAnnounced?: true
    readonly places?: MarkPlaces
    readonly heading?: string
    readonly rehearsal?: string
  })[]
  readonly notes: readonly TimedNote[]
  readonly ossia?: readonly TimedNote[]
  readonly spans?: readonly PlacedSpan[]
  readonly ossiaSpans?: readonly PlacedSpan[]
  readonly rests?: readonly PlacedRest[]
  readonly suspensionsHeld?: readonly PlacedSuspension[]
  readonly chords: readonly {
    readonly startTick: Tick
    readonly symbol: string
    readonly look?: ChordLook
    readonly capo?: CapoChord
  }[]
  readonly pedal?: readonly PedalEvent[]
  readonly staves?: readonly {
    readonly clef: Clef
    readonly transposition?: number
    readonly extra?: ExtraStaff
  }[]
  readonly piano?: boolean
  readonly pianoAt?: number
  readonly sungLines?: StaffSungLines
  readonly heldWords?: readonly HeldWord[]
  readonly continued?: boolean
}

export interface LaterFinger {
  readonly to: Finger
  readonly at?: Tick
}

export interface WrittenNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly octave: number
  readonly accidental: Accidental | null
  readonly tie: boolean
  readonly finger?: Finger
  readonly fingerMarks?: FingerMarks
  readonly fingerLater?: LaterFinger
  readonly fingerMarked?: true
  readonly cross?: Crossing
  readonly continues?: true
  readonly courtesy?: Courtesy
  readonly reminder?: true
  readonly uncautioned?: true
  readonly role?: ChordRole
  readonly into?: Tick
}

export type PrintedSign = Pick<WrittenNote, 'accidental' | 'courtesy' | 'reminder'>

interface InTuplet {
  readonly tupletAt?: Tick
}

export interface BeatMarks {
  readonly tick: Tick
  readonly marks: NoteMarks
  readonly voice?: NoteVoice
}

export interface NotesEvent extends InTuplet {
  readonly kind: 'notes'
  readonly tick: Tick
  readonly duration: Duration
  readonly notes: readonly WrittenNote[]
  readonly marks?: NoteMarks
  readonly graceSigns?: readonly PrintedSign[]
  readonly lyrics?: NoteLyrics
  readonly ends?: BeatMarks
  readonly within?: readonly BeatMarks[]
}

export interface RestEvent extends InTuplet {
  readonly kind: 'rest'
  readonly tick: Tick
  readonly duration: Duration
  readonly hidden: boolean
  readonly consolidated?: true
  readonly marks?: NoteMarks
  readonly within?: readonly BeatMarks[]
}

export type ScoreEvent = NotesEvent | RestEvent

export type Stem = 'auto' | 'up' | 'down'

export interface ScoreVoice {
  readonly events: readonly ScoreEvent[]
  readonly stem: Stem
  readonly voice?: OtherVoice
  readonly lyrics?: 'above' | 'below'
  readonly cue?: true
}

export type SingleStaff = `staff${number}`
export const PIANO_STAVES = ['treble', 'bass'] as const
type PianoStaff = (typeof PIANO_STAVES)[number]
export type StaffId = SingleStaff | PianoStaff
export const singleStaff = (place: number): SingleStaff => `staff${place}`
export function stavesInOrder(
  staves: readonly { readonly extra?: ExtraStaff }[],
  pianoAt: number = staves.length,
): StaffId[] {
  const placesOf = (kept: (extra: ExtraStaff | undefined, place: number) => boolean): StaffId[] =>
    staves.flatMap(({ extra }, place) => (kept(extra, place) ? [singleStaff(place)] : []))
  const beside = (hand: Hand, side: ExtraSide) =>
    placesOf((extra) => extra?.hand === hand && extra.side === side)
  return [
    ...placesOf((extra, place) => !extra && place < pianoAt),
    ...beside('rh', 'above'),
    'treble',
    ...beside('rh', 'below'),
    ...beside('lh', 'above'),
    'bass',
    ...beside('lh', 'below'),
    ...placesOf((extra, place) => !extra && place >= pianoAt),
  ]
}
export const isSingleStaff = (staff: string): staff is SingleStaff => /^staff\d+$/.test(staff)
export const staffPlace = (staff: SingleStaff): number => Number(staff.slice('staff'.length))
export const crossedStaff = (staff: StaffId, cross: Crossing): StaffId =>
  isSingleStaff(staff)
    ? singleStaff(staffPlace(staff) + (cross === 'below' ? 1 : -1))
    : staff === 'treble'
      ? 'bass'
      : 'treble'
export const isStaffId = (value: unknown): value is StaffId =>
  typeof value === 'string' && (isSingleStaff(value) || value === 'treble' || value === 'bass')
export const clefOf = (staff: StaffId): Clef => (staff === 'bass' ? 'bass' : 'treble')
export const clefIn = (measure: Pick<Measure, 'clefs'>, staff: StaffId): Clef =>
  measure.clefs?.[staff] ?? clefOf(staff)

export const switchesOn = (
  { switches = [] }: Pick<Measure, 'switches'>,
  staff: StaffId,
): readonly InstrumentSwitch[] => switches.filter((each) => each.staff === staff)

export const clefAt = (
  measure: Pick<Measure, 'clefs' | 'switches'>,
  staff: StaffId,
  tick: Tick,
): Clef =>
  switchesOn(measure, staff).findLast((each) => each.tick <= tick)?.clef ?? clefIn(measure, staff)

export interface ChordMark {
  readonly tick: Tick
  readonly symbol: string
  readonly look?: ChordLook
  readonly capo?: CapoChord
}

type Transpositions = Readonly<Partial<Record<SingleStaff, number>>>

export interface InstrumentSwitch {
  readonly staff: SingleStaff
  readonly tick: Tick
  readonly clef: Clef
  readonly transposition: number
}

export interface Measure extends BarMarks {
  readonly tempo?: number
  readonly startTick: Tick
  readonly ticks: Tick
  readonly from?: Tick
  readonly time: TimeSignature
  readonly irregular?: true
  readonly timeAnnounced?: true
  readonly key?: Key
  readonly clefs?: Readonly<Partial<Record<StaffId, Clef>>>
  readonly transpositions?: Transpositions
  readonly switches?: readonly InstrumentSwitch[]
  readonly staves: StaffVoices
  readonly absent?: readonly StaffId[]
  readonly ossia?: Partial<StaffVoices>
  readonly chords: readonly ChordMark[]
  readonly pedal?: readonly PedalEvent[]
  readonly pedalsHeld?: readonly PedalEvent[]
  readonly drawn?: DrawnAs
  readonly places?: MarkPlaces
  readonly labels?: readonly MeasureLabel[]
  readonly heading?: string
  readonly rehearsal?: string
}

interface SwitchedInstrument {
  readonly staves: readonly SingleStaff[]
  readonly name: string
  readonly warning: string
}

export interface SwitchingPlayer {
  readonly instruments: readonly SwitchedInstrument[]
}

export interface DividedStaff {
  readonly staff: SingleStaff
  readonly staves: readonly SingleStaff[]
  readonly changes: readonly { readonly bar: number; readonly parts: number }[]
}

export interface DivisiWords {
  readonly divisi: string
  readonly unison: string
}

export type ChangeLabelKind = 'instrument' | 'warning' | 'divisi' | 'unison' | 'cue'

interface MeasureLabel {
  readonly staff: StaffId
  readonly tick: Tick
  readonly text: string
  readonly kind: ChangeLabelKind
}

export type DrawnAs = 'repeat' | 'repeat2' | 'repeat4' | 'rest' | 'restOn'

export type StaffVoices = Readonly<Record<PianoStaff, readonly ScoreVoice[]>> &
  Readonly<Partial<Record<SingleStaff, readonly ScoreVoice[]>>>

export type Condensed = readonly (readonly SingleStaff[])[]

export type ScoreSpan = Span & { readonly staff: StaffId; readonly pitch?: Midi }

export type ScoreSuspension = Suspension & { readonly staff: StaffId }

export interface Cue {
  readonly staff: SingleStaff
  readonly from: SingleStaff
  readonly first: number
  readonly last: number
}

export type NamedCue = Cue & { readonly name?: string }

export interface StaffBracket {
  readonly staves: readonly StaffId[]
  readonly barlinesJoined?: true
}

export interface NotationLayout {
  readonly brackets?: readonly StaffBracket[]
  readonly cues?: readonly NamedCue[]
  readonly staves?: readonly StaffId[]
  readonly pitch?: 'concert' | 'written'
  readonly multiRests?: boolean
  readonly evenlySpaced?: true
  readonly chords?: boolean
  readonly answersHidden?: true
  readonly condensed?: Condensed
  readonly switching?: readonly SwitchingPlayer[]
  readonly divided?: readonly DividedStaff[]
  readonly divisiWords?: DivisiWords
  readonly voices?: Readonly<Partial<Record<StaffId, readonly NoteVoice[]>>>
  readonly stems?: VoiceStems
  readonly voiceRests?: 'shown' | 'hidden'
  readonly syncopations?: Syncopations
  readonly moves?: Moves
  readonly pianoName?: string
}

export const SYNCOPATIONS = ['simple', 'atBeats'] as const
export type Syncopations = (typeof SYNCOPATIONS)[number]

export type VoiceStems = Readonly<Partial<Record<NoteVoice, 'up' | 'down'>>>

export const WHOLE_SCORE: NotationLayout = {}

export interface AlteredNote {
  readonly letter: Letter
  readonly octave: number
  readonly alteration: number
}

export interface AlteredBar {
  readonly signature: number
  readonly notes: readonly AlteredNote[]
}

export type AlteredStaves = Readonly<Partial<Record<StaffId, AlteredBar>>>

export interface Score extends MusicOpening {
  readonly plain?: true
  readonly staves: readonly StaffId[]
  readonly extras?: readonly StaffId[]
  readonly transposed?: Transpositions
  readonly concert?: Transpositions
  readonly measures: readonly Measure[]
  readonly pickup?: true
  readonly condensed?: Readonly<Partial<Record<SingleStaff, readonly SingleStaff[]>>>
  readonly optimize?: true
  readonly brackets?: readonly StaffBracket[]
  readonly spans?: readonly ScoreSpan[]
  readonly ossiaSpans?: readonly ScoreSpan[]
  readonly suspensions?: readonly ScoreSuspension[]
  readonly answersHidden?: true
  readonly sungLines?: StaffSungLines
  readonly heldWords?: readonly HeldWord[]
  readonly altered?: AlteredStaves
  readonly instruments?: Readonly<Partial<Record<StaffId, string>>>
}
