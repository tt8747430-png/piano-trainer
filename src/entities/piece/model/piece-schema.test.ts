import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import { pieceRecordBody } from './content-record'
import {
  parseCollectionSong,
  parseCollectionSongDraft,
  parsePieceRecord,
  parsePieceUpdate,
} from './piece-schema'
import type { ChartPiece } from './types'

const asRow = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

const song: ChartPiece = {
  id: 'made-hymn',
  kind: 'song',
  title: 'A hymn',
  key: 'G',
  meter: '3/4',
  tempo: 90,
  pattern: 'M1',
  sections: [{ kind: 'verse', lines: ['G C D G'] }],
}

const made = (fields: object = {}) => ({ ...song, collection: 'hymns', ...fields })

describe('parsePieceRecord', () => {
  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) =>
      kind === 'piece' ? [[id, body] as const] : [],
    ),
  )('reads the piece row %s as it is written', (_, row) => {
    expect(parsePieceRecord(row)).toStrictEqual({ ok: true, value: row })
  })

  it('gives a piece back whole from its row', () => {
    expect(parsePieceUpdate(song, asRow(pieceRecordBody(song)))).toStrictEqual({
      ok: true,
      value: asRow(song),
    })
  })

  it.each([
    ['a key that is no key', 'key', { ...song, key: 'H' }],
    ['a meter that is no meter', 'meter', { ...song, meter: '4/5' }],
    ['a pattern with no id', 'pattern', { ...song, pattern: '' }],
    [
      'a section of no known kind',
      'sections.0.kind',
      { ...song, sections: [{ kind: 'coda', lines: [] }] },
    ],
    [
      'a staff in an unknown clef',
      'staves.0.clef',
      { ...song, staves: [{ clef: 'alto-8va', notes: '' }] },
    ],
    ['a book with no id', 'source.book', { ...song, source: { book: ' ' } }],
    [
      'a page size that does not exist',
      'layouts.score.pageSize',
      { ...song, layout: { pageSize: 'a9' } },
    ],
    [
      'a layout format that does not exist',
      'layouts.score.pageSize',
      { ...song, layouts: { score: { pageSize: 'a9' } } },
    ],
    ['a field no piece has', 'colour', { ...song, colour: 'red' }],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parsePieceRecord(row)).toMatchObject({ ok: false, field })
  })

  it('refuses an update that turns a song into a study', () => {
    expect(parsePieceUpdate(song, { ...song, kind: 'study' })).toMatchObject({
      ok: false,
      field: 'kind',
    })
  })
})

describe('parseCollectionSong', () => {
  it('reads a song made in the editor', () => {
    expect(parseCollectionSong('made-hymn', made())).toStrictEqual({ ok: true, value: made() })
  })

  it.each([
    ['another song', 'id', made({ id: 'other' })],
    ['a collection with no id', 'collection', made({ collection: ' ' })],
    ['a study', 'kind', made({ kind: 'study' })],
    ['no title', 'title', made({ title: '' })],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseCollectionSong('made-hymn', row)).toMatchObject({ ok: false, field })
    expect(parseCollectionSongDraft('made-hymn', row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft whose note is not yet translated, and refuses it for publishing', () => {
    const draft = made({ note: { en: 'Slowly', ru: '' } })
    expect(parseCollectionSongDraft('made-hymn', draft).ok).toBe(true)
    expect(parseCollectionSong('made-hymn', draft)).toMatchObject({ ok: false, field: 'note.ru' })
  })
})
