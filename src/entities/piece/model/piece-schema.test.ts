import { describe, expect, it } from 'vitest'
import { PIECES } from '../content'
import { pieceRecordBody } from './content-record'
import {
  parseMadeSong,
  parseMadeSongDraft,
  parsePieceRecord,
  parsePieceUpdate,
} from './piece-schema'
import type { ChartPiece, Piece } from './types'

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
  it.each(PIECES.map((piece) => [piece.id, asRow(pieceRecordBody(piece))] as const))(
    'reads the built-in piece %s as it is written',
    (_, row) => {
      expect(parsePieceRecord(row)).toStrictEqual({ ok: true, value: row })
    },
  )

  it.each(PIECES.map((piece) => [piece.id, piece] as const))(
    'gives the built-in piece %s back whole from its row',
    (_, piece: Piece) => {
      expect(parsePieceUpdate(piece, asRow(pieceRecordBody(piece)))).toStrictEqual({
        ok: true,
        value: asRow(piece),
      })
    },
  )

  it.each([
    ['a key that is no key', 'key', { ...song, key: 'H' }],
    ['a meter that is no meter', 'meter', { ...song, meter: '4/5' }],
    ['a pattern that does not exist', 'pattern', { ...song, pattern: 'Z9' }],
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
    ['a book that does not exist', 'source.book', { ...song, source: { book: 'hymnal' } }],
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

describe('parseMadeSong', () => {
  it('reads a song made in the editor', () => {
    expect(parseMadeSong('made-hymn', made())).toStrictEqual({ ok: true, value: made() })
  })

  it.each([
    ['another song', 'id', made({ id: 'other' })],
    ['a collection that does not exist', 'collection', made({ collection: 'carols' })],
    ['a study', 'kind', made({ kind: 'study' })],
    ['no title', 'title', made({ title: '' })],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseMadeSong('made-hymn', row)).toMatchObject({ ok: false, field })
    expect(parseMadeSongDraft('made-hymn', row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft whose note is not yet translated, and refuses it for publishing', () => {
    const draft = made({ note: { en: 'Slowly', ru: '' } })
    expect(parseMadeSongDraft('made-hymn', draft).ok).toBe(true)
    expect(parseMadeSong('made-hymn', draft)).toMatchObject({ ok: false, field: 'note.ru' })
  })
})
