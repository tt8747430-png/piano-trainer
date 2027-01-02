import type { LocalText } from '@piano/ui/lib'
import type { CoverLook } from '@piano/ui/music'
import type { PlaybackOptions } from '@piano/music/arrangement'

import type { PatternId } from '@/entities/pattern/@x/piece'
import {
  parseKey,
  type ChordSize,
  type Clef,
  type Key,
  type Meter,
  type OtherVoice,
  type ExtraStaff,
  type TimeAndTempo,
} from '@piano/music'
import type { Recording } from '@/shared/lib/schedule'
import {
  isSingleStaff,
  type SingleStaff,
  type StaffId,
  type TextStyles,
} from '@piano/music/notation'
import type { LayoutFormat, NotationRules } from './piece-layout'
import type { ScoreHeader } from './score-header'
import type { KeyText } from './key-text'
import type { HandSpans, SavedSpan } from './spans'

export type PieceId = string

export interface Harmony {
  readonly id: string
  readonly name: LocalText
  readonly lines: Readonly<Record<number, string>>
}

export interface Source {
  readonly book: string
  readonly number?: number
  readonly page?: number
}
export const CREDIT_ROLES = [
  'authors',
  'words-and-music',
  'words',
  'music',
  'russian-text',
  'harmony',
  'accompaniment',
  'published-by',
] as const
type CreditRole = (typeof CREDIT_ROLES)[number]
export type Credit =
  { readonly role: CreditRole; readonly names: string } | { readonly role: 'unknown' }

export const ERAS = [
  'medieval',
  'renaissance',
  'baroque',
  'classical',
  'romantic',
  'modern',
  'contemporary',
] as const
type Era = (typeof ERAS)[number]

export const LICENCES = [
  'public-domain',
  'cc0',
  'cc-by',
  'cc-by-sa',
  'cc-by-nc',
  'cc-by-nc-sa',
  'all-rights-reserved',
] as const
type Licence = (typeof LICENCES)[number]

interface EntryCommon {
  readonly id: PieceId
  readonly title: string
  readonly titleEn?: string
  readonly titleRu?: string
  readonly credits?: readonly Credit[]
  readonly source?: Source
  readonly era?: Era
  readonly licence?: Licence
  readonly key: KeyText
  readonly meter: Meter
  readonly note?: LocalText
  readonly added?: string
}

interface PieceCommon extends EntryCommon, TimeAndTempo {
  readonly grouping?: readonly number[]
  readonly tempo: number
  readonly pattern: PatternId
  readonly recordings?: readonly Recording[]
  readonly defaultRecording?: string
}

export interface Hands {
  readonly rh?: string
  readonly lh?: string
}

export type WordsOn = number | 'rh' | 'lh'

export interface Words {
  readonly on: WordsOn
  readonly voice?: OtherVoice
  readonly verses: readonly string[]
}

export type StaffName = LocalText | string

export const STAFF_NAME_MAX = 40

export function staffName(text: string): string | undefined {
  const name = text.trim().slice(0, STAFF_NAME_MAX).trim()
  return name === '' ? undefined : name
}

export const TRANSPOSITION_SPAN = 24

export interface PieceStaff {
  readonly name?: StaffName
  readonly clef?: Clef
  readonly transposition?: number
  readonly extra?: ExtraStaff
  readonly notes: string
  readonly spans?: readonly SavedSpan[]
}

type BarTexts = Readonly<Record<number, string>>

export interface TextChanges {
  readonly length?: number
  readonly at?: BarTexts
}

export interface FieldChanges {
  readonly set?: Readonly<Record<string, unknown>>
  readonly cleared?: readonly string[]
}

export interface StaffChanges extends FieldChanges {
  readonly notes?: TextChanges
}

export interface StavesChanges {
  readonly length?: number
  readonly at?: Readonly<Record<number, StaffChanges>>
}

export type Hand = 'rh' | 'lh'

export interface HandsChanges {
  readonly cleared?: readonly Hand[]
  readonly rh?: TextChanges
  readonly lh?: TextChanges
}

export interface FlowChanges extends FieldChanges {
  readonly lines?: TextChanges
  readonly staves?: StavesChanges
  readonly hands?: HandsChanges
  readonly ossia?: HandsChanges
}

export interface MusicChanges extends FieldChanges {
  readonly movements?: readonly FlowCast[]
  readonly flows?: Readonly<Record<FlowId, FlowChanges>>
}

export type BarPrints = readonly string[]

export interface HandPrints {
  readonly rh: BarPrints
  readonly lh: BarPrints
}

export interface FlowPrints {
  readonly lines: readonly BarPrints[]
  readonly staves: readonly BarPrints[]
  readonly hands: HandPrints
  readonly ossia: HandPrints
}

export type MusicPrints = Readonly<Record<FlowId, FlowPrints>>

export interface PublishedVersion {
  readonly id: string
  readonly name: LocalText
  readonly from?: string
  readonly changes: MusicChanges
}

export interface ChartPiece extends PieceCommon {
  readonly kind: 'song' | 'study'
  readonly lines: readonly string[]
  readonly staves?: readonly PieceStaff[]
  readonly leadSheet?: boolean
  readonly pianoAt?: number
  readonly hands?: Hands
  readonly ossia?: Hands
  readonly handSpans?: HandSpans
  readonly ossiaSpans?: HandSpans
  readonly harmonies?: readonly Harmony[]
  readonly versions?: readonly PublishedVersion[]
  readonly lyrics?: readonly string[]
  readonly lyricsOn?: LyricsStaff
  readonly words?: readonly Words[]
  readonly pedal?: string
  readonly header?: ScoreHeader
  readonly notation?: NotationRules
  readonly playback?: PlaybackOptions
  readonly players?: readonly Player[]
  readonly groups?: readonly PlayerGroup[]
  readonly layouts?: SongLayouts
  readonly styles?: TextStyles
  readonly flow?: FlowFocus
}

export const FLOW_FIELDS = [
  'key',
  'meter',
  'timeSymbol',
  'timeHidden',
  'grouping',
  'tempoUnit',
  'tempoText',
  'tempo',
  'tempoTo',
  'pattern',
  'lines',
  'staves',
  'hands',
  'ossia',
  'handSpans',
  'ossiaSpans',
  'lyrics',
  'words',
  'pedal',
  'header',
  'notation',
] as const satisfies readonly (keyof ChartPiece)[]

export type FlowMusic = Pick<ChartPiece, (typeof FLOW_FIELDS)[number]>

export type FlowId = string

export interface FlowCast {
  readonly id: FlowId
  readonly title?: string
  readonly players?: readonly PlayerId[]
}

export interface Flow extends FlowCast {
  readonly music: FlowMusic
}

export interface FlowFocus extends FlowCast {
  readonly before: readonly Flow[]
  readonly after: readonly Flow[]
}

export type LyricsStaff = number | 'rh'

type MaybeExtra = Pick<PieceStaff, 'extra'>

export const hasOwnStaves = (score: { readonly staves?: readonly MaybeExtra[] }): boolean =>
  score.staves?.some(({ extra }) => !extra) ?? false

export function defaultLyricsStaff(score: {
  readonly staves?: readonly MaybeExtra[]
}): LyricsStaff {
  const first = score.staves?.findIndex(({ extra }) => !extra) ?? -1
  return first < 0 ? 'rh' : first
}

export const lyricsStaff = (piece: Pick<ChartPiece, 'staves' | 'lyricsOn'>): LyricsStaff =>
  piece.lyricsOn ?? defaultLyricsStaff(piece)

export interface DegreePiece extends PieceCommon {
  readonly kind: 'song'
  readonly chordSize: { readonly default: ChordSize; readonly choosable: boolean }
  readonly progression: string | readonly string[]
}

export type Piece = ChartPiece | DegreePiece

export const isDegreePiece = (piece: Entry): piece is DegreePiece => 'progression' in piece

export const isLeadSheet = (piece: Piece): boolean =>
  !isDegreePiece(piece) && piece.leadSheet === true && hasOwnStaves(piece)

export interface Listing extends EntryCommon {
  readonly kind: 'listing'
}

export type Entry = Piece | Listing
export interface SongCollectionSource {
  readonly id: string
  readonly name: LocalText
  readonly look?: CoverLook
  readonly entries: readonly Entry[]
}

export const isPiece = (entry: Entry): entry is Piece => entry.kind !== 'listing'

export function pieceKey(entry: Entry): Key {
  const key = parseKey(entry.key)
  if (!key) throw new RangeError(`${entry.id} is in no key: "${entry.key}"`)
  return key
}

export const PLAYER_KINDS = ['solo', 'section'] as const
export type PlayerKind = (typeof PLAYER_KINDS)[number]

export const INSTRUMENTS = ['piano', 'organ', 'voice', 'chords', 'other'] as const
export type Instrument = (typeof INSTRUMENTS)[number]

export type PlayerId = string

export interface DivisiChange {
  readonly bar: number
  readonly parts: number
}

export interface Divisi {
  readonly staves: readonly SingleStaff[]
  readonly changes: readonly DivisiChange[]
  readonly movements?: Readonly<Record<FlowId, readonly DivisiChange[]>>
}

export interface PlayerInstrument {
  readonly instrument: Instrument
  readonly staves: readonly StaffId[]
  readonly name?: StaffName
  readonly divisi?: Divisi
}

export interface Player {
  readonly id: PlayerId
  readonly name?: StaffName
  readonly short?: string
  readonly kind: PlayerKind
  readonly instruments: readonly PlayerInstrument[]
  readonly chords?: true
}

export const instrumentStaves = (instrument: PlayerInstrument): readonly StaffId[] => [
  ...instrument.staves,
  ...(instrument.divisi?.staves ?? []),
]

export const ownStaves = (staves: readonly StaffId[]): readonly StaffId[] =>
  staves.every(isSingleStaff) ? staves : staves.filter((staff) => !isSingleStaff(staff))

export const ownStavesOf = (player: Player): readonly StaffId[] =>
  player.instruments.flatMap(({ staves }) => ownStaves(staves))

export const playerStaves = (player: Pick<Player, 'instruments'>): readonly StaffId[] =>
  player.instruments.flatMap(instrumentStaves)

export const soleStaff = (player: Pick<Player, 'instruments'>): SingleStaff | undefined => {
  const [only, more] = playerStaves(player)
  return only !== undefined && more === undefined && isSingleStaff(only) ? only : undefined
}

export const openingInstrument = (player: Pick<Player, 'instruments'>): Instrument =>
  player.instruments[0]?.instrument ?? 'other'

export interface PlayerGroup {
  readonly id: string
  readonly name?: StaffName
  readonly players: readonly PlayerId[]
  readonly choir?: true
}

export interface CustomLayout {
  readonly id: string
  readonly name: StaffName
  readonly players: readonly PlayerId[]
  readonly format?: LayoutFormat
}

export interface SongLayouts {
  readonly score?: LayoutFormat
  readonly parts?: Readonly<Record<PlayerId, LayoutFormat>>
  readonly custom?: readonly CustomLayout[]
}
