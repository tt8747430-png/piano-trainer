import { describe, expect, it } from 'vitest'
import { joinedIds, mergeDocuments, type SyncDocument } from './merge'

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
      { joinedFields },
    ).data.list

  it.each([
    ['keeps what each added', ['a', 'b'], ['a', 'c'], ['a'], ['a', 'b', 'c']],
    ['drops what either took out', ['a', 'd'], ['b', 'a'], ['a', 'b', 'c'], ['a', 'd']],
    ['joins two that never met', ['a', 'b'], ['b', 'c'], undefined, ['a', 'b', 'c']],
    ['keeps both when one was empty', [], ['b'], ['a'], ['b']],
    [
      'keeps the order the older one made when the newer only added',
      ['a', 'b', 'c', 'd'],
      ['c', 'b', 'a'],
      ['a', 'b', 'c'],
      ['c', 'b', 'a', 'd'],
    ],
    [
      'keeps the newer order when both made one',
      ['b', 'a', 'c', 'd'],
      ['c', 'b', 'a', 'e'],
      ['a', 'b', 'c'],
      ['b', 'a', 'c', 'd', 'e'],
    ],
    [
      'keeps the order the older one made when the newer took one out',
      ['a', 'c'],
      ['c', 'b', 'a'],
      ['a', 'b', 'c'],
      ['c', 'a'],
    ],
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

  it('keeps the order the older one gave playlists when the newer only added one', () => {
    const playlists = (...ids: string[]) => ids.map((id) => ({ id, items: [] }))
    expect(
      merged(playlists('one', 'two', 'three'), playlists('two', 'one'), playlists('one', 'two')),
    ).toEqual(playlists('two', 'one', 'three'))
  })

  it('knows an item without an id again when its fields come back in another order', () => {
    const kept = { kind: 'playlist', playlist: { id: 'folder-1', name: 'Jazz' } }
    const sent = { playlist: { name: 'Jazz', id: 'folder-1' }, kind: 'playlist' }
    const song = (id: string) => ({ kind: 'song', id })
    expect(merged([song('a')], [sent, song('b')], [kept])).toEqual([song('a'), song('b')])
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

describe('lists kept by song, where a song with none left is left out', () => {
  const [first, second, third] = ['c1', 'c2', 'c3'].map((id) => ({ id }))
  const merged = (mine: unknown, theirs: unknown, joinedFields = ['comments']) =>
    mergeDocuments(
      save(mine === undefined ? {} : { comments: mine }, '2026-12-02'),
      save({ comments: theirs }, '2026-12-01'),
      save({ comments: { waltz: [first] } }, ''),
      { joinedFields },
    ).data.comments

  it.each([
    ['of one song', {}, { waltz: [first, second] }, { waltz: [second] }],
    [
      'of all songs',
      undefined,
      { waltz: [first], song: [second, third] },
      { song: [second, third] },
    ],
  ])('takes the last one %s out and keeps what the other device added', (_what, ...sides) => {
    const [mine, theirs, expected] = sides
    expect(merged(mine, theirs)).toEqual(expected)
  })

  it('keeps what the other device added where the save does not join the field', () => {
    expect(merged(undefined, { waltz: [first], song: [third] }, [])).toEqual({ song: [third] })
  })
})

describe('an item changed on two devices', () => {
  const song = (title: string, notes: string) => [{ id: 'song-1', title, notes }]
  const merged = (mine: unknown, theirs: unknown, base: unknown) =>
    mergeDocuments(
      save({ songs: mine }, '2026-12-02'),
      save({ songs: theirs }, '2026-12-01'),
      save({ songs: base }, ''),
      { apart: { songs: ['title'] } },
    ).data.songs

  it.each([
    ['renamed on the newer, edited on the older', song('New', 'a'), song('Old', 'b'), 'New', 'b'],
    ['edited on the newer, renamed on the older', song('Old', 'b'), song('New', 'a'), 'New', 'b'],
    ['both on both', song('New', 'b'), song('Other', 'c'), 'New', 'b'],
  ])('keeps the name and the rest apart: %s', (_what, mine, theirs, title, notes) => {
    expect(merged(mine, theirs, song('Old', 'a'))).toEqual(song(title, notes))
  })
})

it.each([
  [
    'as the other has it when nothing was changed here',
    ['a', 'b'],
    ['a', 'x', 'b'],
    ['a', 'x', 'b'],
  ],
  ['in the order made here', ['b', 'a'], ['a', 'b', 'x'], ['b', 'a', 'x']],
  ['in the order made elsewhere', ['a', 'b', 'x'], ['b', 'a'], ['b', 'a', 'x']],
])('joins the lessons of a course %s', (_what, mine, theirs, expected) => {
  expect(joinedIds(mine, theirs, ['a', 'b'])).toEqual(expected)
})
