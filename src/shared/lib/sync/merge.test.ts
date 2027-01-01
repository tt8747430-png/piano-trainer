import { describe, expect, it } from 'vitest'
import { mergeDocuments, type SyncDocument } from './merge'

const save = (data: SyncDocument['data'], updatedAt: string): SyncDocument => ({
  id: 'state',
  data,
  updatedAt,
  deleted: false,
})

describe('a list of ids changed on two devices', () => {
  const merged = (mine: unknown, theirs: unknown, base: unknown, joinedFields = ['list']) =>
    mergeDocuments(
      save({ list: mine }, '2026-12-02'),
      save({ list: theirs }, '2026-12-01'),
      save({ list: base }, ''),
      joinedFields,
    ).data.list

  it.each([
    ['keeps what each added', ['a', 'b'], ['a', 'c'], ['a'], ['a', 'b', 'c']],
    ['drops what either took out', ['a', 'd'], ['b', 'a'], ['a', 'b', 'c'], ['a', 'd']],
    ['joins two that never met', ['a', 'b'], ['b', 'c'], undefined, ['a', 'b', 'c']],
    ['keeps both when one was empty', [], ['b'], ['a'], ['b']],
  ])('%s', (_what, mine, theirs, base, expected) => {
    expect(merged(mine, theirs, base)).toEqual(expected)
  })

  it('takes the newer list whole where the save does not name it', () => {
    expect(merged(['accent', 'normal'], ['accent', 'silent'], ['accent'], [])).toEqual([
      'accent',
      'normal',
    ])
  })

  it('joins a playlist renamed on one device and added to on the other', () => {
    const playlist = (name: string, items: string[]) => [{ id: 'folder-1', name, items }]
    expect(
      merged(playlist('Jazz', ['a']), playlist('Mine', ['a', 'b']), playlist('Mine', ['a'])),
    ).toEqual(playlist('Jazz', ['a', 'b']))
  })

  it('joins items without an id by what they hold', () => {
    const note = (at: number) => ({ at, kind: 'circle' })
    expect(merged({ song: [note(1), note(2)] }, { song: [note(3)] }, { song: [note(1)] })).toEqual({
      song: [note(2), note(3)],
    })
  })

  it('keeps an item without an id beside items that have one', () => {
    const playlist = { kind: 'playlist', playlist: { id: 'folder-1' } }
    const song = (id: string) => ({ kind: 'song', id })
    expect(merged([playlist, song('a')], [song('a'), song('b')], [song('a')])).toEqual([
      playlist,
      song('a'),
      song('b'),
    ])
    expect(merged([playlist], [song('b')], [])).toEqual([playlist, song('b')])
    expect(merged([song('b')], [playlist, song('c')], [playlist])).toEqual([song('b'), song('c')])
  })

  it('does the same for lists kept by kind', () => {
    expect(merged({ x: ['a'], y: ['n'] }, { x: ['b'] }, { x: [] })).toEqual({
      x: ['a', 'b'],
      y: ['n'],
    })
  })
})
