import { describe, expect, it } from 'vitest'
import {
  layoutRefs,
  newCustomName,
  savedSongLayouts,
  withCustomLayout,
  type LaidOut,
} from './song-layouts'

const choir: LaidOut = { staves: [{}, {}], leadSheet: true }

describe('custom layouts, as Dorico’s Add Custom Score Layout', () => {
  it('adds a layout with no players, named in turn', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Custom score' })
    expect(one.custom).toEqual([{ id: 'c1', name: 'Custom score', players: [] }])
    expect(newCustomName(one, 'Custom score')).toBe('Custom score 2')
    const two = withCustomLayout(one, { kind: 'add', name: 'Custom score 2' })
    expect(two.custom?.map((each) => each.id)).toEqual(['c1', 'c2'])
  })

  it('renames, keeping the old name for an empty one', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Custom score' })
    const named = withCustomLayout(one, { kind: 'rename', id: 'c1', name: '  Choir ' })
    expect(named.custom?.[0]?.name).toBe('Choir')
    expect(withCustomLayout(named, { kind: 'rename', id: 'c1', name: ' ' })).toBe(named)
  })

  it('chooses its players and deletes it', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Choir' })
    const cast = withCustomLayout(one, { kind: 'players', id: 'c1', players: ['s', 'a', 's'] })
    expect(cast.custom?.[0]?.players).toEqual(['s', 'a'])
    expect(withCustomLayout(cast, { kind: 'remove', id: 'c1' })).toEqual({})
  })

  it('keeps an empty layout in a save, listed only where asked', () => {
    const one = withCustomLayout(undefined, { kind: 'add', name: 'Choir' })
    expect(savedSongLayouts(JSON.parse(JSON.stringify(one)))).toEqual(one)
    const music: LaidOut = { ...choir, layouts: one }
    expect(layoutRefs(music)).not.toContain('custom:c1')
    expect(layoutRefs(music, true)).toContain('custom:c1')
  })
})
