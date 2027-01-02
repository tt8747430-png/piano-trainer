import { EXTRA_SIDES } from '@piano/music'
import { playbackOptionsSchema } from './playback-options'
import * as v from 'valibot'
import {
  chordSize,
  clef,
  filledText,
  list,
  meter,
  otherVoice,
  parseRow,
  parseWith,
  refused,
  tempoUnit,
  textFor,
  type Parsed,
} from '@/shared/lib/schema'
import type { Recording } from '@/shared/lib/schedule'
import { isSingleStaff, isStaffId } from '@piano/music/notation'
import { FLOW_ID, layoutFormatSchema, notationRulesSchema } from './piece-layout'
import { scoreHeaderSchema } from './score-header'
import type { PieceMusic } from './music'
import { musicSplit } from './layout-split'
import { sharedMusicInBars } from './sections-step'
import { HAND_IDS } from './parse-hands'
import { KEY_TEXTS } from './key-text'
import { spansSchema } from './spans'
import { textStylesSchema } from './text-styles-schema'
import { FLOW_TITLE_MAX, MOST_FLOWS, musicOfFlows } from './flows'
import { versionBodies } from './music-changes'
import {
  CREDIT_ROLES,
  ERAS,
  LICENCES,
  FLOW_FIELDS,
  INSTRUMENTS,
  PLAYER_KINDS,
  type ChartPiece,
  type DegreePiece,
  type Piece,
} from './types'
export type RecordedFile = Omit<Recording, 'src'> & { readonly file?: string }

type Unrecorded<P> = P extends unknown
  ? Omit<P, 'recordings'> & { readonly recordings?: readonly RecordedFile[] }
  : never

export type PieceRecord = Unrecorded<Piece>

export interface CollectionSong extends ChartPiece {
  readonly collection: string
}

const SONG_MUSIC_FIELDS = [
  'leadSheet',
  'pianoAt',
  'lyricsOn',
  'players',
  'groups',
  'layouts',
  'styles',
] as const satisfies readonly (keyof PieceMusic)[]

const barKey = v.pipe(v.string(), v.regex(/^\d+$/))
const fieldChanges = {
  set: v.optional(v.record(v.string(), v.unknown())),
  cleared: v.optional(list(v.string())),
}
const textChanges = v.optional(
  v.strictObject({
    length: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
    at: v.optional(v.record(barKey, v.string())),
  }),
)
const handsChanges = v.optional(
  v.strictObject({
    cleared: v.optional(list(v.picklist(['rh', 'lh']))),
    rh: textChanges,
    lh: textChanges,
  }),
)
const musicChangesSchema = v.strictObject({
  ...fieldChanges,
  movements: v.optional(
    list(
      v.strictObject({
        id: v.pipe(v.string(), v.regex(FLOW_ID)),
        title: v.optional(v.pipe(v.string(), v.regex(/\S/), v.maxLength(FLOW_TITLE_MAX))),
        players: v.optional(list(v.string())),
      }),
    ),
  ),
  flows: v.optional(
    v.record(
      v.string(),
      v.strictObject({
        ...fieldChanges,
        lines: textChanges,
        staves: v.optional(
          v.strictObject({
            length: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
            at: v.optional(
              v.record(barKey, v.strictObject({ ...fieldChanges, notes: textChanges })),
            ),
          }),
        ),
        hands: handsChanges,
        ossia: handsChanges,
      }),
    ),
  ),
})

const keyText = v.picklist(KEY_TEXTS)
const patternId = filledText
const count = v.pipe(v.number(), v.integer(), v.minValue(0))
const hands = v.strictObject({ rh: v.optional(v.string()), lh: v.optional(v.string()) })
const spans = v.optional(spansSchema)
const handSpans = v.optional(v.strictObject({ rh: spans, lh: spans }))

export function entryFields(published: boolean) {
  const text = textFor(published)
  return {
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
    era: v.optional(v.picklist(ERAS)),
    licence: v.optional(v.picklist(LICENCES)),
    source: v.optional(
      v.strictObject({
        book: filledText,
        number: v.optional(count),
        page: v.optional(count),
      }),
    ),
    key: keyText,
    meter,
    note: v.optional(text),
  }
}

const RECORDED_ONCE = 'Each recording has its own id, and the default is one of them'

function recordedOnce({
  recordings = [],
  defaultRecording,
}: Pick<PieceRecord, 'recordings' | 'defaultRecording'>): boolean {
  const ids = new Set(recordings.map(({ id }) => id))
  return (
    ids.size === recordings.length && (defaultRecording === undefined || ids.has(defaultRecording))
  )
}

const divisiChanges = list(
  v.strictObject({
    bar: v.pipe(v.number(), v.integer(), v.minValue(1)),
    parts: v.pipe(v.number(), v.integer(), v.minValue(1)),
  }),
)

function pieceSchemas(published: boolean) {
  const text = textFor(published)
  const entry = entryFields(published)
  const played = {
    ...entry,
    timeSymbol: v.optional(v.literal(true)),
    timeHidden: v.optional(v.literal(true)),
    grouping: v.optional(list(v.pipe(v.number(), v.integer(), v.minValue(1)))),
    tempoUnit: v.optional(tempoUnit),
    tempoText: v.optional(v.string()),
    tempo: v.number(),
    tempoTo: v.optional(v.number()),
    pattern: patternId,
  }
  const recordingId = v.pipe(v.string(), v.regex(/^[a-z0-9-]{1,40}$/))
  const recorded = {
    recordings: v.optional(
      list(
        v.strictObject({
          id: recordingId,
          name: v.optional(v.pipe(v.string(), v.regex(/\S/))),
          sync: v.pipe(
            list(
              v.strictObject({
                bar: v.pipe(v.number(), v.integer(), v.minValue(1)),
                beat: v.optional(v.pipe(v.number(), v.minValue(0))),
                at: v.pipe(v.number(), v.minValue(0)),
              }),
            ),
            v.minLength(1),
          ),
          tuning: v.optional(v.number()),
          file: v.optional(v.pipe(v.string(), v.regex(/\S/))),
        }),
      ),
    ),
    defaultRecording: v.optional(recordingId),
  }
  const chart = {
    ...played,
    kind: v.picklist(['song', 'study']),
    lines: list(v.string()),
    staves: v.optional(
      list(
        v.strictObject({
          name: v.optional(v.union([v.string(), text])),
          clef: v.optional(clef),
          transposition: v.optional(v.pipe(v.number(), v.integer())),
          extra: v.optional(
            v.strictObject({
              hand: v.picklist(HAND_IDS),
              side: v.picklist(EXTRA_SIDES),
              bars: list(v.strictObject({ first: count, last: count })),
            }),
          ),
          notes: v.string(),
          spans,
        }),
      ),
    ),
    leadSheet: v.optional(v.boolean()),
    pianoAt: v.optional(v.pipe(v.number(), v.integer(), v.minValue(0))),
    hands: v.optional(hands),
    ossia: v.optional(hands),
    handSpans,
    ossiaSpans: handSpans,
    harmonies: v.optional(
      list(
        v.strictObject({
          id: v.string(),
          name: text,
          lines: v.record(v.pipe(v.string(), v.regex(/^\d+$/)), v.string()),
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
    playback: v.optional(playbackOptionsSchema),
    players: v.optional(
      list(
        v.strictObject({
          id: v.string(),
          name: v.optional(v.union([v.string(), text])),
          short: v.optional(v.string()),
          kind: v.picklist(PLAYER_KINDS),
          instruments: v.pipe(
            list(
              v.strictObject({
                instrument: v.picklist(INSTRUMENTS),
                staves: list(v.pipe(v.string(), v.guard(isStaffId))),
                name: v.optional(v.union([v.string(), text])),
                divisi: v.optional(
                  v.strictObject({
                    staves: list(v.pipe(v.string(), v.guard(isSingleStaff))),
                    changes: divisiChanges,
                    movements: v.optional(
                      v.record(v.pipe(v.string(), v.regex(FLOW_ID)), divisiChanges),
                    ),
                  }),
                ),
              }),
            ),
            v.minLength(1),
          ),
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
    styles: v.optional(textStylesSchema),
    layouts: v.optional(
      v.strictObject({
        score: v.optional(layoutFormatSchema),
        parts: v.optional(v.record(v.string(), layoutFormatSchema)),
        custom: v.optional(
          list(
            v.strictObject({
              id: v.string(),
              name: v.union([v.string(), text]),
              players: list(v.string()),
              format: v.optional(layoutFormatSchema),
            }),
          ),
        ),
      }),
    ),
  }
  const {
    id: _id,
    title: _title,
    titleEn: _titleEn,
    titleRu: _titleRu,
    credits: _credits,
    source: _source,
    era: _era,
    licence: _licence,
    note: _note,
    kind: _kind,
    harmonies: _harmonies,
    ...flat
  } = chart
  const flowMusic = v.pick(v.strictObject(flat), FLOW_FIELDS)
  const flows = v.pipe(
    list(
      v.strictObject({
        id: v.pipe(v.string(), v.regex(FLOW_ID)),
        title: v.optional(v.pipe(v.string(), v.regex(/\S/), v.maxLength(FLOW_TITLE_MAX))),
        players: v.optional(list(v.string())),
        music: flowMusic,
      }),
    ),
    v.minLength(1),
    v.maxLength(MOST_FLOWS),
  )
  const songMusic = v.pick(v.strictObject(flat), SONG_MUSIC_FIELDS).entries
  const versionMusic = v.strictObject({ ...songMusic, title: v.optional(v.string()), flows })
  const versionId = v.pipe(v.string(), v.regex(/^[a-z0-9-]{1,40}$/))
  const song = v.omit(v.strictObject(chart), FLOW_FIELDS).entries
  const chartRecord: v.GenericSchema<unknown, Unrecorded<ChartPiece>> = v.pipe(
    v.strictObject({
      ...song,
      flows,
      versions: v.optional(
        list(
          v.strictObject({
            id: versionId,
            name: text,
            from: v.optional(versionId),
            changes: musicChangesSchema,
          }),
        ),
      ),
      ...recorded,
    }),
    v.check((body) => recordedOnce(body), RECORDED_ONCE),
    v.check(({ versions, ...body }) => {
      const read = versionBodies(body, versions ?? [])
      return [...read.values()].every((music) => v.is(versionMusic, music))
    }, 'Each version applies to the music it comes from'),
    v.transform(({ flows: written, ...rest }) => ({ ...rest, ...musicOfFlows(rest, written) })),
  )
  const degreeRecord: v.GenericSchema<unknown, Unrecorded<DegreePiece>> = v.pipe(
    v.strictObject({
      ...played,
      ...recorded,
      kind: v.literal('song'),
      chordSize: v.strictObject({ default: chordSize, choosable: v.boolean() }),
      progression: v.union([v.string(), list(v.string())]),
    }),
    v.check((body) => recordedOnce(body), RECORDED_ONCE),
  )
  const collectionSong: v.GenericSchema<unknown, CollectionSong> = v.pipe(
    v.strictObject({
      ...song,
      flows,
      kind: v.literal('song'),
      collection: filledText,
    }),
    v.transform(({ flows: written, ...rest }) => ({ ...rest, ...musicOfFlows(rest, written) })),
  )
  return { chartRecord, degreeRecord, collectionSong }
}

const published = pieceSchemas(true)
const drafted = pieceSchemas(false)

export const pieceRecordSchema = v.union([published.chartRecord, published.degreeRecord])
export const collectionSongSchema = published.collectionSong

const songBody = (body: unknown): unknown => sharedMusicInBars(musicSplit(body))

export function parsePieceRecord(body: unknown): Parsed<PieceRecord> {
  const degree = typeof body === 'object' && body !== null && 'progression' in body
  return degree
    ? parseWith(published.degreeRecord, sharedMusicInBars(body))
    : parseWith(published.chartRecord, songBody(body))
}

function withOwnRecordings(entry: Piece, record: PieceRecord): Piece {
  const { recordings, defaultRecording, ...rest } = record
  const kept = (recordings ?? []).flatMap(({ file: _file, ...recording }) => {
    const src = entry.recordings?.find(({ id }) => id === recording.id)?.src
    return src ? [{ ...recording, src }] : []
  })
  if (kept.length === 0) return rest
  const chosen = kept.some(({ id }) => id === defaultRecording) ? { defaultRecording } : {}
  return { ...rest, recordings: kept, ...chosen }
}

export function parsePieceUpdate(entry: Piece, body: unknown): Parsed<Piece> {
  const parsed = parsePieceRecord(body)
  if (!parsed.ok) return parsed
  const record = parsed.value
  if (record.id !== entry.id)
    return refused('id', `Expected "${entry.id}" but received "${record.id}"`)
  if (record.kind !== entry.kind)
    return refused('kind', `Expected "${entry.kind}" but received "${record.kind}"`)
  return { ok: true, value: withOwnRecordings(entry, record) }
}

export const parseCollectionSong = (id: string, body: unknown): Parsed<CollectionSong> =>
  parseRow(published.collectionSong, id, songBody(body))

export const parseCollectionSongDraft = (id: string, body: unknown): Parsed<CollectionSong> =>
  parseRow(drafted.collectionSong, id, songBody(body))
