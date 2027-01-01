import {
  type MusicOpening,
  type BarMarks,
  type Chord,
  type ChordLook,
  type Courtesy,
  type Clef,
  type Finger,
  type Hand,
  type BarClefs,
  type Key,
  type Meter,
  type Midi,
  type NoteLyrics,
  type NoteMarks,
  type PedalEvent,
  type SpelledNote,
  type Tick,
  type Tone,
  type OtherVoice,
  type PitchedInstrument,
  type Syllable,
  type Span,
  type PlacedSpan,
  type PlacedRest,
  type RestMarks,
  type Crossing,
  type ExtraStaff,
} from '@piano/music'
import type { PlaybackOptions } from './playback-options'

export interface ChartChord extends Chord {
  readonly beats: number
  readonly method?: string
  readonly look?: ChordLook
  readonly words?: Syllable
}
export interface PlacedNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly finger?: Finger
  readonly marks?: NoteMarks
  readonly lyrics?: NoteLyrics
  readonly voice?: OtherVoice
  readonly cross?: Crossing
  readonly courtesy?: Courtesy
}
export interface WrittenHands {
  readonly rh?: readonly PlacedNote[]
  readonly lh?: readonly PlacedNote[]
}
export interface ChartBar extends BarMarks {
  readonly chords: readonly ChartChord[]
  readonly beatsBeforeChords?: number
  readonly beats: number
  readonly hands?: WrittenHands
  readonly ossia?: WrittenHands
  readonly clefs?: BarClefs
}
export interface ChartSection {
  readonly systems: readonly (readonly ChartBar[])[]
}
export interface Chart extends MusicOpening {
  readonly grouping?: readonly number[]
  readonly sections: readonly ChartSection[]
  readonly pedal?: readonly PedalEvent[]
  readonly spans?: readonly PlacedSpan[]
  readonly ossiaSpans?: readonly PlacedSpan[]
  readonly rests?: readonly PlacedRest[]
}

export const barsOfChart = (chart: Pick<Chart, 'sections'>): readonly ChartBar[] =>
  chart.sections.flatMap((section) => section.systems.flat())

export type StaffNote = Omit<PlacedNote, 'cross'>
export interface StaffMusic {
  readonly clef: Clef
  readonly transposition?: number
  readonly extra?: ExtraStaff
  readonly notes: readonly StaffNote[]
  readonly spans?: readonly Span[]
  readonly rests?: readonly RestMarks[]
}

export type FigureToken =
  | { readonly kind: 'chord' }
  | { readonly kind: 'triad'; readonly inversion: 0 | 1 | 2; readonly octaves: 0 | 1 | 2 }
  | { readonly kind: 'upper-voices' }
  | { readonly kind: 'chord-degree'; readonly degree: number }
  | { readonly kind: 'voice'; readonly index: number }
  | { readonly kind: 'below-root'; readonly semitones: 1 | 2 | 3 }
  | { readonly kind: 'scale-degree'; readonly degree: number }
  | { readonly kind: 'bass-degree'; readonly degree: number }
  | { readonly kind: 'key-triad'; readonly triad: 'I' | 'IV' | 'V' }
  | { readonly kind: 'shell' }
  | { readonly kind: 'approach' }
export interface FigureTone {
  readonly token: FigureToken
  readonly finger?: Finger
}
export interface FigureEvent {
  readonly start: Tick
  readonly duration: Tick
  readonly tones: readonly FigureTone[]
  readonly accent: boolean
}
export interface EventFigure {
  readonly kind: 'events'
  readonly events: readonly FigureEvent[]
  readonly inThree?: readonly FigureEvent[]
  readonly onMajor?: readonly FigureEvent[]
  readonly inCompound?: readonly FigureEvent[]
  readonly inCompoundOnMajor?: readonly FigureEvent[]
  readonly inSix?: readonly FigureEvent[]
}
export type TuneFigure =
  | {
      readonly kind: 'tune'
      readonly use: 'double' | 'harmony'
      readonly withoutTune: EventFigure
    }
  | {
      readonly kind: 'tune'
      readonly use: 'ends'
      readonly between: EventFigure
      readonly withoutTune: EventFigure
    }
export type Figure = EventFigure | TuneFigure
export interface EventPattern {
  readonly id: string
  readonly rh: EventFigure
  readonly lh: EventFigure
}
export interface TunePattern {
  readonly id: string
  readonly rh: TuneFigure
  readonly lh: EventFigure
  readonly withoutTune: EventPattern
}
export type Pattern = EventPattern | TunePattern

export type NoteHand = Hand | 'staff'
export interface PerformedChord extends Chord {
  readonly symbol: string
  readonly tones: readonly Tone[]
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly bar: number
  readonly method?: string
  readonly look?: ChordLook
  readonly pattern?: string
  readonly hand?: readonly Midi[]
}
export interface PerformanceBar extends BarMarks {
  readonly written?: number
  readonly tempo?: number
  readonly startTick: Tick
  readonly beats: number
  readonly split?: true
  readonly section: number
  readonly system: number
  readonly chords: readonly number[]
  readonly key?: Key
  readonly meter?: Meter
  readonly grouping?: readonly number[]
  readonly clefs?: BarClefs
  readonly timeAnnounced?: true
}
export interface PerformanceNote {
  readonly midi: Midi
  readonly spelled: SpelledNote
  readonly hand: NoteHand
  readonly plays?: Hand
  readonly staff?: number
  readonly instrument?: PitchedInstrument
  readonly silent?: true
  readonly finger?: Finger
  readonly startTick: Tick
  readonly durationTicks: Tick
  readonly velocity: number
  readonly chord?: number
  readonly marks?: NoteMarks
  readonly lyrics?: NoteLyrics
  readonly voice?: OtherVoice
  readonly cross?: Crossing
  readonly courtesy?: Courtesy
  readonly heldUntil?: Tick
  readonly heldFrom?: Tick
  readonly fromGrace?: number
  readonly tiedGraces?: readonly number[]
}

export const playedBy = ({ hand, plays }: Pick<PerformanceNote, 'hand' | 'plays'>): NoteHand =>
  plays ?? hand

export const isStruck = (note: PerformanceNote): boolean => note.heldFrom === undefined

export const isAsked = (note: PerformanceNote): boolean => isStruck(note) && note.silent !== true

export interface BeatGroup {
  readonly tick: Tick
  readonly bar: number
  readonly chord?: number
  readonly notes: readonly number[]
}
export interface LiveBeat {
  readonly tick: Tick
  readonly until: Tick
  readonly factor: number
}
export interface Performance extends MusicOpening {
  readonly plain?: true
  readonly totalTicks: Tick
  readonly staves?: readonly Pick<StaffMusic, 'clef' | 'transposition' | 'extra'>[]
  readonly pianoAt?: number
  readonly bars: readonly PerformanceBar[]
  readonly chords: readonly PerformedChord[]
  readonly notes: readonly PerformanceNote[]
  readonly ossia?: readonly PerformanceNote[]
  readonly spans?: readonly PlacedSpan[]
  readonly ossiaSpans?: readonly PlacedSpan[]
  readonly rests?: readonly PlacedRest[]
  readonly beatGroups: readonly BeatGroup[]
  readonly pedal: readonly PedalEvent[]
  readonly timing?: readonly {
    readonly startTick: Tick
    readonly durationTicks: Tick
    readonly marks: NoteMarks
    readonly tempo?: number
  }[]
  readonly liveTempo?: readonly LiveBeat[]
  readonly playback?: PlaybackOptions
}
