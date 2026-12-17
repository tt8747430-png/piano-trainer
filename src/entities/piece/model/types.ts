import type { PatternId } from '@/entities/pattern/@x/piece'
import type { LocalText } from '@/shared/i18n'
import { isOneOf } from '@/shared/lib'
import {
  LETTERS,
  parseKey,
  type ChordSize,
  type Clef,
  type Key,
  type Letter,
  type Meter,
  type OtherVoice,
  type TempoUnit,
} from '@/shared/lib/music'
import type { SectionKind } from '@/shared/lib/arrangement'
import type { Recording } from '@/shared/lib/schedule'
import type { StaffId } from '@/shared/lib/notation'
import type { LayoutFormat, NotationRules } from './piece-layout'
import type { ScoreHeader } from './score-header'

export type PieceId = string

export type KeyText = `${Letter}${'' | '#' | 'b'}${'' | 'm'}` | 'open'

export const KEY_TEXTS: readonly KeyText[] = [
  'open',
  ...LETTERS.flatMap((letter) =>
    (['', '#', 'b'] as const).flatMap((sign) =>
      (['', 'm'] as const).map((mode): KeyText => `${letter}${sign}${mode}`),
    ),
  ),
]

export interface Section {
  readonly kind: SectionKind
  readonly n?: number
  readonly label?: string
  readonly last?: boolean
  readonly detail?: LocalText
  readonly key?: KeyText
  readonly meter?: Meter
  readonly pattern?: PatternId
  readonly lines: readonly string[]
  readonly words?: readonly (readonly string[])[]
}

export interface Harmony {
  readonly id: string
  readonly name: LocalText
  readonly sections: Readonly<Record<number, readonly string[]>>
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

interface EntryCommon {
  readonly id: PieceId
  readonly title: string
  readonly titleEn?: string
  readonly titleRu?: string
  readonly credits?: readonly Credit[]
  readonly source?: Source
  readonly key: KeyText
  readonly meter: Meter
  readonly note?: LocalText
}

interface PieceCommon extends EntryCommon {
  readonly timeSymbol?: true
  readonly tempoUnit?: TempoUnit
  readonly tempoText?: string
  readonly tempo: number
  readonly tempoTo?: number
  readonly pattern: PatternId
  readonly recording?: Recording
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
  readonly notes: string
}

export interface ChartPiece extends PieceCommon {
  readonly kind: 'song' | 'study'
  readonly sections: readonly Section[]
  readonly staves?: readonly PieceStaff[]
  readonly leadSheet?: boolean
  readonly hands?: Hands
  readonly ossia?: Hands
  readonly harmonies?: readonly Harmony[]
  readonly lyrics?: readonly string[]
  readonly lyricsOn?: LyricsStaff
  readonly words?: readonly Words[]
  readonly pedal?: string
  readonly header?: ScoreHeader
  readonly notation?: NotationRules
  readonly players?: readonly Player[]
  readonly groups?: readonly PlayerGroup[]
  readonly layouts?: SongLayouts
}

export type LyricsStaff = number | 'rh'

export const defaultLyricsStaff = (score: { readonly staves?: readonly unknown[] }): LyricsStaff =>
  score.staves?.length ? 0 : 'rh'

export const lyricsStaff = (piece: Pick<ChartPiece, 'staves' | 'lyricsOn'>): LyricsStaff =>
  piece.lyricsOn ?? defaultLyricsStaff(piece)

export interface DegreePiece extends PieceCommon {
  readonly kind: 'song'
  readonly chordSize: { readonly default: ChordSize; readonly choosable: boolean }
  readonly progression: string | readonly Section[]
}

export type Piece = ChartPiece | DegreePiece

export const isDegreePiece = (piece: Entry): piece is DegreePiece => 'progression' in piece

export const isLeadSheet = (piece: Piece): boolean =>
  !isDegreePiece(piece) && piece.leadSheet === true && (piece.staves?.length ?? 0) > 0

export interface Listing extends EntryCommon {
  readonly kind: 'listing'
}

export type Entry = Piece | Listing
export type CollectionId =
  | 'learning-songs'
  | 'bozhe-spasibo'
  | 'called-to-play'
  | 'called-to-play-2'
  | 'hymns'
  | 'worship'
  | 'gorshkov'
  | 'studies'

export const SONG_COLLECTION_IDS = [
  'learning-songs',
  'bozhe-spasibo',
  'called-to-play',
  'called-to-play-2',
  'hymns',
  'worship',
  'gorshkov',
] as const satisfies readonly CollectionId[]
export type SongCollectionId = (typeof SONG_COLLECTION_IDS)[number]
export const isSongCollectionId = isOneOf<SongCollectionId>(SONG_COLLECTION_IDS)
export interface Collection {
  readonly id: CollectionId
  readonly name: LocalText
  readonly entries: readonly Entry[]
}

export interface CollectionPlan {
  readonly id: CollectionId
  readonly name: LocalText
  readonly entries: readonly (PieceId | Listing)[]
}

export const definePiece = (piece: Piece): Piece => piece

export const defineListing = (listing: Omit<Listing, 'kind'>): Listing => ({
  ...listing,
  kind: 'listing',
})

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

export interface Player {
  readonly id: PlayerId
  readonly name?: StaffName
  readonly short?: string
  readonly kind: PlayerKind
  readonly instrument: Instrument
  readonly staves: readonly StaffId[]
  readonly chords?: true
}

export interface PlayerGroup {
  readonly id: string
  readonly name?: StaffName
  readonly players: readonly PlayerId[]
  readonly choir?: true
}

export interface CustomLayout {
  readonly id: string
  readonly name: string
  readonly players: readonly PlayerId[]
  readonly format?: LayoutFormat
}

export interface SongLayouts {
  readonly score?: LayoutFormat
  readonly parts?: Readonly<Record<PlayerId, LayoutFormat>>
  readonly custom?: readonly CustomLayout[]
}
