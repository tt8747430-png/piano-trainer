import * as v from 'valibot'
import { BOOK_IDS } from '@/entities/book/@x/piece'
import { PATTERN_IDS } from '@/entities/pattern/@x/piece'
import { SECTION_KINDS } from '@/shared/lib/arrangement'
import {
  chordSize,
  clef,
  filledText,
  list,
  meter,
  otherVoice,
  parseRow,
  parseWith,
  tempoUnit,
  textFor,
  type Parsed,
} from '@/shared/lib/schema'
import type { Recording } from '@/shared/lib/schedule'
import { isStaffId } from '@/shared/lib/notation'
import { layoutFormatSchema, notationRulesSchema } from './piece-layout'
import { scoreHeaderSchema } from './score-header'
import { musicSplit } from './layouts-split'
import {
  CREDIT_ROLES,
  KEY_TEXTS,
  SONG_COLLECTION_IDS,
  INSTRUMENTS,
  PLAYER_KINDS,
  type ChartPiece,
  type DegreePiece,
  type Piece,
  type SongCollectionId,
} from './types'

type Unrecorded<P> = P extends unknown
  ? Omit<P, 'recording'> & { readonly recording?: Omit<Recording, 'src'> }
  : never

export type PieceRecord = Unrecorded<Piece>

export interface MadeSong extends ChartPiece {
  readonly collection: SongCollectionId
}

const keyText = v.picklist(KEY_TEXTS)
const patternId = v.picklist(PATTERN_IDS)
const count = v.pipe(v.number(), v.integer(), v.minValue(0))
const hands = v.strictObject({ rh: v.optional(v.string()), lh: v.optional(v.string()) })

function pieceSchemas(published: boolean) {
  const text = textFor(published)
  const section = v.strictObject({
    kind: v.picklist(SECTION_KINDS),
    n: v.optional(count),
    label: v.optional(v.string()),
    last: v.optional(v.boolean()),
    detail: v.optional(text),
    key: v.optional(keyText),
    meter: v.optional(meter),
    pattern: v.optional(patternId),
    lines: list(v.string()),
  })
  const entry = {
    id: filledText,
    title: filledText,
    titleEn: v.optional(v.string()),
    titleRu: v.optional(v.string()),
    credits: v.optional(
      list(
        v.variant('role', [
          v.strictObject({ role: v.picklist(CREDIT_ROLES), names: v.string() }),
          v.strictObject({ role: v.literal('unknown') }),
        ]),
      ),
    ),
    source: v.optional(
      v.strictObject({
        book: v.picklist(BOOK_IDS),
        number: v.optional(count),
        page: v.optional(count),
      }),
    ),
    key: keyText,
    meter,
    note: v.optional(text),
  }
  const played = {
    ...entry,
    timeSymbol: v.optional(v.literal(true)),
    tempoUnit: v.optional(tempoUnit),
    tempoText: v.optional(v.string()),
    tempo: v.number(),
    tempoTo: v.optional(v.number()),
    pattern: patternId,
  }
  const recording = v.optional(
    v.strictObject({ start: v.number(), tempo: v.number(), tuning: v.optional(v.number()) }),
  )
  const chart = {
    ...played,
    kind: v.picklist(['song', 'study']),
    sections: list(section),
    staves: v.optional(
      list(
        v.strictObject({
          name: v.optional(v.union([v.string(), text])),
          clef: v.optional(clef),
          transposition: v.optional(v.pipe(v.number(), v.integer())),
          notes: v.string(),
        }),
      ),
    ),
    leadSheet: v.optional(v.boolean()),
    hands: v.optional(hands),
    ossia: v.optional(hands),
    harmonies: v.optional(
      list(
        v.strictObject({
          id: v.string(),
          name: text,
          sections: v.record(v.pipe(v.string(), v.regex(/^\d+$/)), list(v.string())),
        }),
      ),
    ),
    lyrics: v.optional(list(v.string())),
    lyricsOn: v.optional(v.union([count, v.literal('rh')])),
    words: v.optional(
      list(
        v.strictObject({
          on: v.union([count, v.picklist(['rh', 'lh'])]),
          voice: v.optional(otherVoice),
          verses: list(v.string()),
        }),
      ),
    ),
    pedal: v.optional(v.string()),
    header: v.optional(scoreHeaderSchema),
    notation: v.optional(notationRulesSchema),
    players: v.optional(
      list(
        v.strictObject({
          id: v.string(),
          name: v.optional(v.union([v.string(), text])),
          short: v.optional(v.string()),
          kind: v.picklist(PLAYER_KINDS),
          instrument: v.picklist(INSTRUMENTS),
          staves: list(v.pipe(v.string(), v.guard(isStaffId))),
          chords: v.optional(v.literal(true)),
        }),
      ),
    ),
    groups: v.optional(
      list(
        v.strictObject({
          id: v.string(),
          name: v.optional(v.union([v.string(), text])),
          players: list(v.string()),
          choir: v.optional(v.literal(true)),
        }),
      ),
    ),
    layouts: v.optional(
      v.strictObject({
        score: v.optional(layoutFormatSchema),
        parts: v.optional(v.record(v.string(), layoutFormatSchema)),
        custom: v.optional(
          list(
            v.strictObject({
              id: v.string(),
              name: v.string(),
              players: list(v.string()),
              format: v.optional(layoutFormatSchema),
            }),
          ),
        ),
      }),
    ),
  }
  const chartRecord: v.GenericSchema<unknown, Unrecorded<ChartPiece>> = v.strictObject({
    ...chart,
    recording,
  })
  const degreeRecord: v.GenericSchema<unknown, Unrecorded<DegreePiece>> = v.strictObject({
    ...played,
    recording,
    kind: v.literal('song'),
    chordSize: v.strictObject({ default: chordSize, choosable: v.boolean() }),
    progression: v.union([v.string(), list(section)]),
  })
  const madeSong: v.GenericSchema<unknown, MadeSong> = v.strictObject({
    ...chart,
    kind: v.literal('song'),
    collection: v.picklist(SONG_COLLECTION_IDS),
  })
  return { chartRecord, degreeRecord, madeSong }
}

const published = pieceSchemas(true)
const drafted = pieceSchemas(false)

export const pieceRecordSchema = v.union([published.chartRecord, published.degreeRecord])
export const madeSongSchema = published.madeSong

const refused = (field: string, problem: string): Parsed<never> => ({ ok: false, field, problem })

export function parsePieceRecord(body: unknown): Parsed<PieceRecord> {
  const degree = typeof body === 'object' && body !== null && 'progression' in body
  return degree
    ? parseWith(published.degreeRecord, body)
    : parseWith(published.chartRecord, musicSplit(body))
}

function withOwnRecording(entry: Piece, record: PieceRecord): Piece {
  const file = entry.recording?.src
  const { recording, ...rest } = record
  if (!recording || !file) return rest
  return { ...rest, recording: { ...recording, src: file } }
}

export function parsePieceUpdate(entry: Piece, body: unknown): Parsed<Piece> {
  const parsed = parsePieceRecord(body)
  if (!parsed.ok) return parsed
  const record = parsed.value
  if (record.id !== entry.id)
    return refused('id', `Expected "${entry.id}" but received "${record.id}"`)
  if (record.kind !== entry.kind)
    return refused('kind', `Expected "${entry.kind}" but received "${record.kind}"`)
  return { ok: true, value: withOwnRecording(entry, record) }
}

export const parseMadeSong = (id: string, body: unknown): Parsed<MadeSong> =>
  parseRow(published.madeSong, id, musicSplit(body))

export const parseMadeSongDraft = (id: string, body: unknown): Parsed<MadeSong> =>
  parseRow(drafted.madeSong, id, musicSplit(body))
