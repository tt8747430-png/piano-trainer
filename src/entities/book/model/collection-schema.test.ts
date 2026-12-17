import { describe, expect, it } from 'vitest'
import { CHORD_SHEET_SET } from '@/entities/chord-sheet'
import { PATTERN_SHELVES } from '@/entities/pattern'
import { BOOKS } from '../content/books'
import { parseCollection, parseCollectionDraft } from './collection-schema'

const asRow = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

const text = (en: string, ru = en) => ({ en, ru })

const method = (fields: object = {}) => ({
  id: 'called-to-play',
  kind: 'method',
  title: 'Called to Play for Him',
  author: 'A. Savchenko',
  name: text('Called to Play', 'Призван играть'),
  ...fields,
})

const sheets = (fields: object = {}) => ({
  id: 'sheets',
  kind: 'sheets',
  shelf: 'worship',
  songs: [{ id: 'one', name: 'One', by: 'Band', text: 'C 4/4; verse: C | F', tempo: 100 }],
  ...fields,
})

describe('parseCollection', () => {
  it.each(
    [...BOOKS, ...PATTERN_SHELVES, CHORD_SHEET_SET].map((each) => [each.id, asRow(each)] as const),
  )('reads the built-in collection %s as it is written', (id, row) => {
    expect(parseCollection(id, row)).toStrictEqual({ ok: true, value: row })
  })

  const { name: _name, ...book } = { ...method(), kind: 'book' }
  const shelf = { id: 'ways', kind: 'shelf', name: text('Ways', 'Способы') }
  const blank = { id: 'one', name: 'One', by: '', text: '', tempo: 100 }

  it.each([
    ['another collection', 'called-to-play', 'id', method({ id: 'gorshkov' })],
    ['a collection of no known kind', 'called-to-play', 'kind', method({ kind: 'album' })],
    ['a method book with no short name', 'called-to-play', 'name', { ...book, kind: 'method' }],
    ['a plain book with a short name', 'called-to-play', 'name', method({ kind: 'book' })],
    ['a book with no author', 'called-to-play', 'author', { ...book, author: '' }],
    ['a shelf on a book with no id', 'ways', 'book', { ...shelf, book: '' }],
    ['a sheet with no chords', 'sheets', 'songs.0.text', sheets({ songs: [blank] })],
    [
      'a sheet too fast to play',
      'sheets',
      'songs.0.tempo',
      sheets({ songs: [{ ...blank, text: 'C', tempo: 400 }] }),
    ],
    ['a set that names no shelf', 'sheets', 'shelf', sheets({ shelf: '' })],
  ])('refuses %s, naming the field', (_, id, field, row) => {
    expect(parseCollection(id, row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft still to be translated or written, and refuses it for publishing', () => {
    const draft = method({ name: { en: 'Called to Play', ru: '' } })
    expect(parseCollectionDraft('called-to-play', draft)).toStrictEqual({ ok: true, value: draft })
    expect(parseCollection('called-to-play', draft)).toMatchObject({ ok: false, field: 'name.ru' })
    const unwritten = sheets({ songs: [blank] })
    expect(parseCollectionDraft('sheets', unwritten).ok).toBe(true)
  })
})
