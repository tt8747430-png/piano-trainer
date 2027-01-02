import type { PlaybackOptions, SectionKind } from '@piano/music/arrangement'
import type { MovementEdit } from './movements'
import type { CommandId } from './commands'
import type {
  ChordLook,
  CurveSide,
  Ink,
  FermataHold,
  LineWordsPlace,
  TrillAccidental,
  FinalSpeed,
  NoteLevel,
  MarkSize,
  Notehead,
  PedalEvent,
  PlayPass,
  QuarterAccidental,
  Microtone,
  StemSide,
  TempoWord,
  NoteVoice,
  Crossing,
  TypedDynamics,
  TextRun,
  EndingMarks,
  RehearsalMark,
  FingerLook,
  WrittenFinger,
  TempoFlag,
  TempoFlags,
  TempoLook,
  MidBarline,
  Courtesy,
  ExtraSide,
  Accidental,
  BeamMark,
  Chord,
  Clef,
  Key,
  Letter,
  Midi,
  NoteSpacing,
  SpelledNote,
  TempoUnit,
  Tick,
  Offset,
} from '@piano/music'
import type { BarMarkChoice } from './bar-marks'
import type {
  AddedInterval,
  AnswerPart,
  IntervalBase,
  NaturalSign,
  NextNoteFit,
  PitchMap,
  ScaleOf,
} from './notes'
import type { VoicePair } from './voices'
import type { DurationScale } from './scale'
import type { PitchFrom } from './letter-pitch'
import type { OssiaEdit } from './ossia'
import type { NoteFlag } from './stems'
import type { SpanFlag } from './spans'
import type { NewInstrument } from './instruments'
import {
  type CastEdit,
  type HeaderField,
  type LayoutFormat,
  type CustomLayoutEdit,
  type LayoutRef,
  type NotationRules,
  type StaffName,
  type Draft,
  type Layer,
  type HandId,
  type NoteLayer,
  type PlayerId,
} from '@/entities/piece'
import type { AccompanimentChoice, Patterns } from '@/entities/pattern'
import type { Clip } from './clip'
import { topStaff } from './rows'
import type { TakePart } from './take-edits'
import type { Line } from './lines'
import type { MarkChoice, TextFlag } from './marks'
import type { MarkEnd, MarkRef, MoveScope } from './mark-edits'
import type { TransposeApplies } from './settings'
import type { CharacterFlag, NoteValue, StaffId, TextStyles } from '@piano/music/notation'
import type { ChosenValue, Dots } from './values'
import type { TimeChoice } from './meters'
import { DEFAULT_GRID } from './grid'

export interface Snapshot {
  readonly command: CommandId | null
  readonly draft: Draft
  readonly caret: Tick
  readonly layer: Layer
  readonly selection: Selection | null
  readonly mark: MarkRef | null
  readonly chordNote: Midi | null
  readonly grace: boolean
}

export interface TickSpan {
  readonly from: Tick
  readonly to: Tick
}

export const SELECT_FILTERS = ['top', 'bottom', 'voice1', 'voice2', 'voice3', 'voice4'] as const
type SelectFilter = (typeof SELECT_FILTERS)[number]

export const MARK_FILTERS = ['dynamics', 'slurs', 'articulations', 'words', 'pedal'] as const
export type MarkFilter = (typeof MARK_FILTERS)[number]
export const LEFT_OUT_FILTERS = [
  'dynamics',
  'slurs',
  'articulations',
  'words',
] as const satisfies readonly MarkFilter[]

export interface Selection {
  readonly anchor: TickSpan
  readonly head: TickSpan
  readonly keep?: SelectFilter
  readonly without?: readonly MarkFilter[]
  readonly staffHead?: NoteLayer
}

export interface Struck {
  readonly at: Tick
  readonly time: number
  readonly keys: readonly Midi[]
  readonly layer: Layer
  readonly written: boolean
}

export type EditMode = 'replace' | 'chord' | 'pitches'
export const INSERT_SCOPES = ['voice', 'player', 'global', 'bar'] as const
export type InsertScope = (typeof INSERT_SCOPES)[number]

export interface InsertReach {
  readonly scope: InsertScope
  readonly stop: Tick | null
}

export const insertReach = ({
  insertScope,
  insertStop,
}: Pick<EditorState, 'insertScope' | 'insertStop'>): InsertReach => ({
  scope: insertScope,
  stop: insertStop,
})

interface GrowingLine {
  readonly layer: NoteLayer
  readonly from: Tick
  readonly line: Line
}

export interface EditorState extends Snapshot {
  readonly value: ChosenValue
  readonly grid: Tick
  readonly mode: EditMode
  readonly insert: boolean
  readonly insertScope: InsertScope
  readonly insertStop: Tick | null
  readonly caretShown: boolean
  readonly pitchFirst: boolean
  readonly waiting: readonly Midi[]
  readonly waitingSince: number
  readonly restInput: boolean
  readonly forceInput: boolean
  readonly slashInput: boolean
  readonly dotting: Dots
  readonly graceKind: GraceKind
  readonly addOnDrag: boolean
  readonly caretLocked: boolean
  readonly caretReach: NoteLayer | null
  readonly voice: NoteVoice
  readonly struck: Struck | null
  readonly enteringAt: { readonly layer: Layer; readonly tick: Tick } | null
  readonly clip: Clip | null
  readonly moreMarks: readonly MarkRef[]
  readonly moveScope: MoveScope
  readonly layoutRef: LayoutRef
  readonly growing: GrowingLine | null
  readonly past: readonly Snapshot[]
  readonly future: readonly Snapshot[]
}

export type GraceKind = 'acciaccatura' | 'appoggiatura'

export type BarEdit =
  | 'insert'
  | 'insertBefore'
  | 'insertEnd'
  | 'delete'
  | 'split'
  | 'join'
  | 'unroll'
  | 'trimEnd'
  | 'systemBreak'
  | 'oneSystem'
  | 'removeSystemBreaks'
  | 'resetSystems'
  | 'newSection'

export const INSERT_PLACES = ['end', 'start', 'before', 'after'] as const
export type InsertPlace = (typeof INSERT_PLACES)[number]

export type ClipEdit =
  | 'copy'
  | 'cut'
  | 'paste'
  | 'pasteHalf'
  | 'pasteDouble'
  | 'pasteVoice1'
  | 'pasteVoice2'
  | 'pasteVoice3'
  | 'pasteVoice4'
  | 'pasteOssia'
  | 'pasteArticulations'
  | 'pasteLyrics'
  | 'swap'

export type CaretMove = 'step' | 'bar' | 'system' | 'end'

export type EditorAction =
  | { readonly type: 'layer'; readonly layer: Layer; readonly tick?: Tick }
  | { readonly type: 'value'; readonly value: ChosenValue['value']; readonly retime?: boolean }
  | { readonly type: 'dot'; readonly dots?: Dots }
  | { readonly type: 'cycleDots' }
  | {
      readonly type: 'tuplet'
      readonly num: number
      readonly numbase?: number
      readonly value?: NoteValue
    }
  | { readonly type: 'numeral' }
  | { readonly type: 'nashville' }
  | {
      readonly type: 'tempoChange'
      readonly tempo: number | null
      readonly word?: TempoWord | undefined
      readonly unit?: TempoUnit | undefined
      readonly text?: string | undefined
      readonly to?: number | null | undefined
      readonly flags?: TempoFlags | undefined
      readonly keepsWords?: true
      readonly at?: Tick | undefined
    }
  | { readonly type: 'tempoFlag'; readonly flag: TempoFlag }
  | { readonly type: 'text'; readonly text: string; readonly runs?: readonly TextRun[] | null }
  | { readonly type: 'figures'; readonly text: string; readonly until?: Tick }
  | { readonly type: 'mode'; readonly mode: Exclude<EditMode, 'replace'> }
  | { readonly type: 'insert' }
  | { readonly type: 'insertScope'; readonly scope?: InsertScope }
  | { readonly type: 'insertStop' }
  | { readonly type: 'noteInput'; readonly on?: boolean; readonly system?: -1 | 1 }
  | { readonly type: 'pitchFirst' }
  | { readonly type: 'restInput' }
  | { readonly type: 'forceInput' }
  | { readonly type: 'dotting'; readonly dots: Dots }
  | { readonly type: 'graceKind'; readonly kind: GraceKind }
  | { readonly type: 'addOnDrag' }
  | { readonly type: 'lockCaret' }
  | { readonly type: 'reachCaret'; readonly direction: -1 | 1 }
  | { readonly type: 'markHere'; readonly direction: -1 | 1 }
  | { readonly type: 'marksOnly'; readonly kind: MarkFilter }
  | { readonly type: 'leaveOut'; readonly kind: MarkFilter }
  | { readonly type: 'undoTo'; readonly steps: number }
  | { readonly type: 'mergePedals' }
  | { readonly type: 'splitPedals' }
  | { readonly type: 'requantize' }
  | { readonly type: 'intoKey' }
  | { readonly type: 'lyricVerse'; readonly by: -1 | 1 }
  | { readonly type: 'chorus'; readonly verse?: number; readonly turnsOn?: boolean }
  | { readonly type: 'voice'; readonly create?: 'voice' | 'slash' }
  | { readonly type: 'cross'; readonly to: Crossing; readonly joins?: boolean }
  | {
      readonly type: 'move'
      readonly by: CaretMove
      readonly direction: -1 | 1
      readonly extend?: boolean
    }
  | {
      readonly type: 'place'
      readonly tick: Tick
      readonly layer: Layer
      readonly extend?: boolean
      readonly key?: Midi
      readonly grace?: boolean
      readonly voice?: NoteVoice
    }
  | { readonly type: 'deselect' }
  | { readonly type: 'selectAll' }
  | { readonly type: 'selectMore' }
  | { readonly type: 'filter'; readonly keep: SelectFilter }
  | { readonly type: 'repeat' }
  | { readonly type: 'swap'; readonly direction: -1 | 1; readonly joins?: boolean }
  | { readonly type: 'copyTo'; readonly tick: Tick; readonly layer: NoteLayer }
  | { readonly type: 'chordNote'; readonly direction: -1 | 1; readonly onward?: true }
  | { readonly type: 'staff'; readonly direction: -1 | 1 }
  | { readonly type: 'reachStaff'; readonly direction: -1 | 1; readonly far: boolean }
  | { readonly type: 'spanStaves'; readonly to: NoteLayer }
  | { readonly type: 'voiceStep'; readonly direction: -1 | 1 }
  | {
      readonly type: 'key'
      readonly key: Midi
      readonly time: number
      readonly together?: number
    }
  | {
      readonly type: 'pitch'
      readonly letter: Letter
      readonly toward: PitchFrom
      readonly shift?: number
    }
  | { readonly type: 'rest' }
  | { readonly type: 'delete'; readonly back?: boolean }
  | { readonly type: 'step'; readonly steps: number; readonly joins?: boolean }
  | {
      readonly type: 'addStaff'
      readonly place: number
      readonly name?: StaffName
      readonly clef?: Clef
      readonly lower?: Clef
      readonly transposition?: number
      readonly belowPiano?: true
    }
  | { readonly type: 'removeStaff'; readonly place: number; readonly count?: number }
  | { readonly type: 'renameStaff'; readonly place: number; readonly name: string }
  | { readonly type: 'renamePlayer'; readonly id: string; readonly name: string }
  | { readonly type: 'cast'; readonly cast: CastEdit }
  | ({ readonly type: 'addInstrument'; readonly player: PlayerId } & NewInstrument)
  | { readonly type: 'moveInstrumentUp'; readonly player: PlayerId; readonly at: number }
  | { readonly type: 'removeInstrument'; readonly player: PlayerId; readonly at: number }
  | { readonly type: 'divisi'; readonly parts: number }
  | { readonly type: 'addExtraStaff'; readonly hand: HandId; readonly side: ExtraSide }
  | { readonly type: 'removeExtraStaff' }
  | { readonly type: 'movement'; readonly edit: MovementEdit }
  | { readonly type: 'unison' }
  | { readonly type: 'orderStaves'; readonly order: readonly StaffId[] }
  | {
      readonly type: 'staffInstrument'
      readonly place: number
      readonly name?: StaffName
      readonly clef: Clef
      readonly transposition?: number
    }
  | { readonly type: 'piano'; readonly hidden: boolean }
  | { readonly type: 'shift'; readonly semitones: number; readonly steps?: number }
  | { readonly type: 'respell'; readonly direction?: -1 | 1 }
  | { readonly type: 'simplifyAccidentals' }
  | { readonly type: 'renameChord' }
  | { readonly type: 'chordLook'; readonly look: ChordLook }
  | { readonly type: 'courtesy'; readonly look?: Courtesy; readonly turnsOn?: boolean }
  | { readonly type: 'grace'; readonly kind?: GraceKind }
  | { readonly type: 'accidental'; readonly accidental: Accidental; readonly turnsOn?: boolean }
  | {
      readonly type: 'quarterTone'
      readonly accidental: QuarterAccidental
      readonly turnsOn?: boolean
    }
  | { readonly type: 'microtone'; readonly accidental: Microtone; readonly turnsOn?: boolean }
  | { readonly type: 'naturalSign'; readonly sign: NaturalSign; readonly turnsOn?: boolean }
  | {
      readonly type: 'fingers'
      readonly fingers: readonly WrittenFinger[]
    }
  | { readonly type: 'mark'; readonly mark: MarkChoice; readonly turnsOn?: boolean }
  | { readonly type: 'clearArticulations' }
  | { readonly type: 'removeAccidentals' }
  | { readonly type: 'scissors'; readonly every?: true }
  | { readonly type: 'meetNext'; readonly fit: NextNoteFit }
  | { readonly type: 'chooseMark'; readonly mark: MarkRef; readonly more?: boolean }
  | { readonly type: 'holdMark'; readonly mark: MarkRef }
  | {
      readonly type: 'moveMark'
      readonly from: Tick
      readonly to: Tick
      readonly layers?: { readonly from: NoteLayer; readonly to: NoteLayer }
      readonly joins?: boolean
    }
  | { readonly type: 'markStep'; readonly direction: -1 | 1; readonly ticks?: number }
  | { readonly type: 'grid'; readonly direction: -1 | 1 }
  | { readonly type: 'setGrid'; readonly grid: Tick }
  | { readonly type: 'intensity'; readonly direction: -1 | 1 }
  | {
      readonly type: 'offsets'
      readonly moves: readonly { readonly mark: MarkRef; readonly by: number }[]
    }
  | { readonly type: 'flip' }
  | { readonly type: 'placement'; readonly side: CurveSide | null }
  | { readonly type: 'stem'; readonly side: StemSide | null }
  | { readonly type: 'stemLength'; readonly by: number; readonly joins?: boolean }
  | { readonly type: 'tupletSide'; readonly side: CurveSide }
  | { readonly type: 'hide'; readonly turnsOn?: boolean }
  | { readonly type: 'answer'; readonly of?: AnswerPart; readonly turnsOn?: boolean }
  | { readonly type: 'nudge'; readonly by: number }
  | {
      readonly type: 'placeMark'
      readonly along: number
      readonly by: number
      readonly joins?: boolean
    }
  | { readonly type: 'resetPosition'; readonly everywhere?: true }
  | { readonly type: 'moveToAllLayouts' }
  | { readonly type: 'moveScope'; readonly scope?: MoveScope }
  | { readonly type: 'openLayout'; readonly layoutRef: LayoutRef }
  | { readonly type: 'arch'; readonly to: Offset; readonly joins?: boolean }
  | {
      readonly type: 'beamEnd'
      readonly layer: NoteLayer
      readonly tick: Tick
      readonly end: MarkEnd
      readonly by: number
      readonly joins?: boolean
    }
  | {
      readonly type: 'slurEnd'
      readonly end: MarkEnd
      readonly to: Offset
      readonly joins?: boolean
    }
  | {
      readonly type: 'stretchEnding'
      readonly bar: number
      readonly to: number
      readonly joins?: boolean
    }
  | {
      readonly type: 'moveClef'
      readonly staff: NoteLayer
      readonly from: number
      readonly to: number
      readonly joins?: boolean
    }
  | {
      readonly type: 'moveSyllable'
      readonly verse: number
      readonly from: Tick
      readonly to: Tick
      readonly joins?: boolean
    }
  | {
      readonly type: 'moveChord'
      readonly from: Tick
      readonly to: Tick
      readonly joins?: boolean
    }
  | {
      readonly type: 'stretchMark'
      readonly from: Tick
      readonly until?: Tick
      readonly end: MarkEnd
      readonly to: Tick
      readonly joins?: boolean
    }
  | { readonly type: 'line'; readonly line: Line; readonly turnsOn?: boolean }
  | { readonly type: 'dynamics'; readonly typed: TypedDynamics | null }
  | { readonly type: 'syllable'; readonly verse: number; readonly text: string }
  | { readonly type: 'verseText'; readonly verse: number; readonly text: string }
  | { readonly type: 'tie' }
  | {
      readonly type: 'interval'
      readonly intervals: readonly AddedInterval[]
      readonly base?: IntervalBase
    }
  | { readonly type: 'beam'; readonly beam: BeamMark | null; readonly turnsOn?: boolean }
  | {
      readonly type: 'beamAsEighths'
      readonly layer: NoteLayer
      readonly voice: NoteVoice
      readonly first: Tick
      readonly last: Tick
    }
  | { readonly type: 'invert' }
  | { readonly type: 'retrograde' }
  | { readonly type: 'rotate'; readonly by: 1 | -1 }
  | { readonly type: 'scale'; readonly by: DurationScale; readonly about?: Tick }
  | { readonly type: 'explode' }
  | { readonly type: 'slashes' }
  | { readonly type: 'realize' }
  | { readonly type: 'nameChords'; readonly everyBar?: true }
  | { readonly type: 'exchangeVoices'; readonly pair: VoicePair }
  | { readonly type: 'moveToStaff'; readonly by: 1 | -1 }
  | { readonly type: 'changeVoice'; readonly to: NoteVoice }
  | { readonly type: 'swapHands' }
  | { readonly type: 'ossia'; readonly edit: OssiaEdit }
  | { readonly type: 'removeTime' }
  | { readonly type: 'barLength'; readonly units: number }
  | { readonly type: 'barNumber'; readonly number: number }
  | {
      readonly type: 'noteSpacing'
      readonly bar: number
      readonly spacing: NoteSpacing | undefined
    }
  | {
      readonly type: 'moveSystem'
      readonly bar: number
      readonly room: number
      readonly joins?: boolean
    }
  | { readonly type: 'stepSystem'; readonly starts: readonly number[]; readonly by: 1 | -1 }
  | { readonly type: 'rehearsalMark'; readonly mark: RehearsalMark }
  | { readonly type: 'rhythmSlash'; readonly turnsOn?: boolean }
  | { readonly type: 'textBox' }
  | { readonly type: 'textFlag'; readonly flag: TextFlag }
  | { readonly type: 'characterFlag'; readonly flag: CharacterFlag }
  | { readonly type: 'paragraphStyle'; readonly style: string }
  | { readonly type: 'textSystem' }
  | { readonly type: 'implode' }
  | { readonly type: 'closeScore' }
  | { readonly type: 'openScore' }
  | { readonly type: 'reduceToPiano' }
  | { readonly type: 'transformScale'; readonly from: ScaleOf; readonly to: ScaleOf }
  | { readonly type: 'mapPitches'; readonly maps: readonly PitchMap[] }
  | { readonly type: 'regroup' }
  | { readonly type: 'notehead'; readonly head: Notehead | null }
  | { readonly type: 'ink'; readonly ink: Ink | null }
  | { readonly type: 'fermataHold'; readonly hold: FermataHold | null }
  | { readonly type: 'lineWords'; readonly words: string }
  | { readonly type: 'lineWordsAt'; readonly at: LineWordsPlace | null }
  | { readonly type: 'trillAccidental'; readonly accidental: TrillAccidental | null }
  | { readonly type: 'finalSpeed'; readonly speed: FinalSpeed | null }
  | { readonly type: 'fingerLook'; readonly look: FingerLook | null }
  | { readonly type: 'fingerToAfter'; readonly after: Tick | null }
  | { readonly type: 'noteLevel'; readonly level: NoteLevel | null }
  | { readonly type: 'markSize'; readonly size: MarkSize | null }
  | { readonly type: 'pass'; readonly pass: PlayPass; readonly turnsOn?: boolean }
  | { readonly type: 'velocity'; readonly velocity: number | null; readonly joins?: boolean }
  | { readonly type: 'flag'; readonly flag: NoteFlag; readonly turnsOn?: boolean }
  | { readonly type: 'spanFlag'; readonly flag: SpanFlag }
  | { readonly type: 'chord'; readonly chord: Chord }
  | {
      readonly type: 'take'
      readonly parts: readonly TakePart[]
      readonly pedal?: readonly PedalEvent[]
      readonly overdub?: boolean
    }
  | { readonly type: 'bars'; readonly edit: BarEdit }
  | { readonly type: 'barRest' }
  | {
      readonly type: 'systemEnd'
      readonly move: 'push' | 'pull'
      readonly from: number
      readonly next: number
    }
  | { readonly type: 'lockSystems'; readonly starts: readonly number[] }
  | { readonly type: 'insertBars'; readonly place: InsertPlace; readonly count: number }
  | { readonly type: 'clip'; readonly edit: ClipEdit }
  | { readonly type: 'ending'; readonly ending: EndingMarks }
  | { readonly type: 'addEndings' }
  | { readonly type: 'barMarks'; readonly choice: BarMarkChoice; readonly turnsOn?: boolean }
  | {
      readonly type: 'midBarline'
      readonly barline: MidBarline['barline']
      readonly turnsOn?: boolean
    }
  | { readonly type: 'barsBy'; readonly count: number }
  | {
      readonly type: 'clef'
      readonly staff: NoteLayer
      readonly clef: Clef
      readonly bar: number
      readonly to?: number
    }
  | { readonly type: 'sectionKind'; readonly section: number; readonly kind: SectionKind | null }
  | { readonly type: 'sectionWords'; readonly section: number; readonly words: string }
  | { readonly type: 'joinSection'; readonly section: number }
  | {
      readonly type: 'moveSection'
      readonly section: number
      readonly to: number
      readonly joins?: boolean
    }
  | { readonly type: 'barKey'; readonly bar: number; readonly key: Key }
  | { readonly type: 'time'; readonly bar: number; readonly time: TimeChoice }
  | {
      readonly type: 'tempo'
      readonly mark: number
      readonly unit: TempoUnit
      readonly text?: string | null
      readonly to?: number | null
      readonly look?: TempoLook
    }
  | {
      readonly type: 'accompany'
      readonly from: Tick
      readonly to: Tick
      readonly choice: AccompanimentChoice
      readonly patterns: Patterns
    }
  | {
      readonly type: 'transpose'
      readonly semitones: number
      readonly applies: TransposeApplies
      readonly chosen?: SpelledNote
    }
  | {
      readonly type: 'credits'
      readonly title: string
      readonly header: Readonly<Partial<Record<HeaderField, string>>>
      readonly endText?: string
    }
  | {
      readonly type: 'layout'
      readonly layout: LayoutFormat
      readonly of?: LayoutRef
      readonly joins?: boolean
    }
  | { readonly type: 'customLayout'; readonly edit: CustomLayoutEdit }
  | { readonly type: 'textStyles'; readonly styles: TextStyles }
  | { readonly type: 'notation'; readonly notation: NotationRules; readonly joins?: boolean }
  | { readonly type: 'playback'; readonly playback: PlaybackOptions; readonly joins?: boolean }
  | {
      readonly type: 'lengthen'
      readonly steps: number
      readonly byValue?: true
      readonly joins?: boolean
    }
  | { readonly type: 'advance' }
  | { readonly type: 'endTuplet' }
  | { readonly type: 'undo' }
  | { readonly type: 'redo' }

export const initialEditor = (
  draft: Draft,
  insert = false,
  layoutRef: LayoutRef = 'score',
): EditorState => ({
  command: null,
  draft,
  caret: 0,
  layer: topStaff(draft),
  value: { value: 4, dots: 0 },
  grid: DEFAULT_GRID,
  mode: 'replace',
  insert,
  insertScope: 'voice',
  insertStop: null,
  caretShown: true,
  pitchFirst: false,
  waiting: [],
  waitingSince: 0,
  restInput: false,
  forceInput: false,
  slashInput: false,
  dotting: 1,
  graceKind: 'appoggiatura',
  addOnDrag: false,
  caretLocked: false,
  caretReach: null,
  voice: 1,
  selection: null,
  chordNote: null,
  grace: false,
  struck: null,
  enteringAt: null,
  clip: null,
  mark: null,
  moreMarks: [],
  moveScope: 'global',
  layoutRef,
  growing: null,
  past: [],
  future: [],
})
