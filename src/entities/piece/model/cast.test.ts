import { describe, expect, it } from 'vitest'
import { playerStaves } from './types'
import {
  changedGroup,
  changedPlayer,
  isSplittable,
  joinedPlayer,
  nextJoinable,
  playerInGroup,
  playerInNewGroup,
  splitPlayer,
  staffOrderFor,
  withoutGroup,
} from './cast'
import { groupsOf, playersOf, savedPlayers, type Cast } from './players'

const choir = {
  staves: [{ name: 'Soprano' }, { name: 'Alto' }, { name: 'Tenor' }, { name: 'Bass' }],
  leadSheet: false,
}

describe('the cast as Dorico Setup edits it', () => {
  it('renames a player and makes it a single player', () => {
    const edit = changedPlayer(choir, 'staff0', { name: 'Descant', kind: 'solo' })
    expect(edit.players[0]).toMatchObject({ id: 'staff0', name: 'Descant', kind: 'solo' })
    expect(edit.groups).toEqual(groupsOf(choir))
  })

  it('sets and clears the chord symbols flag', () => {
    const on = changedPlayer(choir, 'staff1', { chords: true })
    expect(on.players[1]?.chords).toBe(true)
    const off = changedPlayer({ ...choir, ...on }, 'staff1', { chords: false })
    expect(off.players[1]).not.toHaveProperty('chords')
  })

  it('moves a player out of the choir and into a new group', () => {
    const out = playerInGroup(choir, 'staff3', null)
    expect(out.groups).toEqual([
      { id: 'choir', players: ['staff0', 'staff1', 'staff2'], choir: true },
    ])
    const fresh = playerInNewGroup({ ...choir, ...out }, 'piano')
    expect(fresh.groups.at(-1)).toEqual({ id: 'group2', players: ['piano'] })
    const back = playerInGroup({ ...choir, ...out }, 'staff3', 'choir')
    expect(back.groups[0]?.players).toEqual(['staff0', 'staff1', 'staff2', 'staff3'])
  })

  it('renames a group, turns its choir condensing off and removes it', () => {
    const named = changedGroup(choir, 'choir', { name: 'Chorus', choir: false })
    expect(named.groups).toEqual([
      { id: 'choir', name: 'Chorus', players: ['staff0', 'staff1', 'staff2', 'staff3'] },
    ])
    expect(withoutGroup(choir, 'choir').groups).toEqual([])
  })

  it('joins a player with the next on its own staves, and splits them again', () => {
    expect(nextJoinable(choir, 'staff0')?.id).toBe('staff1')
    expect(nextJoinable(choir, 'staff3')).toBeUndefined()
    const joined = joinedPlayer(choir, 'staff0')
    const both = joined.players[0]
    expect(both && playerStaves(both)).toEqual(['staff0', 'staff1'])
    expect(joined.players.map((player) => player.id)).not.toContain('staff1')
    expect(joined.groups[0]?.players).toEqual(['staff0', 'staff2', 'staff3'])
    expect(both && isSplittable(both)).toBe(true)
    const split = splitPlayer({ ...choir, ...joined }, 'staff0')
    expect(split.players.map(playerStaves)).toEqual([
      ['staff0'],
      ['staff1'],
      ['staff2'],
      ['staff3'],
      ['treble', 'bass'],
    ])
    expect(split.groups[0]?.players).toEqual(['staff0', 'voice0', 'staff2', 'staff3'])
    expect(split.players[1]?.name).toBe('Alto')
  })

  it('keeps a split player’s id short however often it is joined and split', () => {
    let cast: Cast = choir
    let last = 'staff0'
    for (const at of [1, 2, 3]) {
      cast = { ...cast, ...joinedPlayer(cast, last) }
      cast = { ...cast, ...splitPlayer(cast, last) }
      last = playersOf(cast)[at]?.id ?? ''
    }
    expect(savedPlayers(cast.players)).toEqual(cast.players)
    expect(new Set(playersOf(cast).map((player) => player.id)).size).toBe(5)
  })

  it('never splits or joins the piano', () => {
    const piano = playersOf(choir).find((player) => player.id === 'piano')
    expect(piano && isSplittable(piano)).toBe(false)
    expect(nextJoinable(choir, 'piano')).toBeUndefined()
  })

  it('orders the staves by the players dragged into a new order', () => {
    expect(staffOrderFor(choir, ['staff2', 'staff3', 'staff0', 'staff1', 'piano'])).toEqual([
      'staff2',
      'staff3',
      'staff0',
      'staff1',
      'treble',
      'bass',
    ])
  })
})
