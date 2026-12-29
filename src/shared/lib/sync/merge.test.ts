import { describe, expect, it } from 'vitest'
import { mergeDocuments, type SyncDocument } from './merge'

const save = (data: SyncDocument['data'], updatedAt: string): SyncDocument => ({
  id: 'state',
  data,
  updatedAt,
  deleted: false,
})

describe('a list of ids changed on two devices', () => {
  const merged = (mine: unknown, theirs: unknown, base: unknown, idLists = ['list']) =>
    mergeDocuments(
      save({ list: mine }, '2026-12-02'),
      save({ list: theirs }, '2026-12-01'),
      save({ list: base }, ''),
      idLists,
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

  it('does the same for lists kept by kind', () => {
    expect(merged({ x: ['a'], y: ['n'] }, { x: ['b'] }, { x: [] })).toEqual({
      x: ['a', 'b'],
      y: ['n'],
    })
  })
})
