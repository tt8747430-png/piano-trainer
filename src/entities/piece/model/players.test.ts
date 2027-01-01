import { describe, expect, it } from 'vitest'
import { groupsOf, playersOf, restaffedPlayers, savedPlayers } from './players'
import { openingInstrument, playerStaves, type Player } from './types'
import { layoutOf, layoutRefs, savedSongLayouts, withLayoutFormat } from './song-layouts'

const named = (...names: (string | undefined)[]) =>
  names.map((name) => (name === undefined ? {} : { name }))

const choir = { staves: named('Soprano', 'Alto', 'Tenor', 'Bass'), leadSheet: true }

describe('players', () => {
  it('makes the piano hands one player when none are saved', () => {
    expect(playersOf({})).toEqual([
      {
        id: 'piano',
        kind: 'solo',
        instruments: [{ instrument: 'piano', staves: ['treble', 'bass'] }],
        chords: true,
      },
    ])
  })

  it('makes neighbouring staves of one name one player, and the piano another', () => {
    const players = playersOf({ staves: named('Voice', 'Piano', 'Piano', 'Voice') })
    expect(
      players.map((player) => ({
        id: player.id,
        staves: playerStaves(player),
        instrument: openingInstrument(player),
      })),
    ).toEqual([
      { id: 'staff0', staves: ['staff0'], instrument: 'voice' },
      { id: 'staff1', staves: ['staff1', 'staff2'], instrument: 'piano' },
      { id: 'staff3', staves: ['staff3'], instrument: 'voice' },
      { id: 'piano', staves: ['treble', 'bass'], instrument: 'piano' },
    ])
  })

  it('keeps unnamed staves apart', () => {
    expect(playersOf({ staves: named(undefined, undefined), leadSheet: true })).toHaveLength(2)
  })

  it('shows chord symbols over the first player when no piano plays', () => {
    expect(playersOf(choir).map((player) => player.chords ?? false)).toEqual([
      true,
      false,
      false,
      false,
    ])
  })

  it('shows chord symbols over the top player and the piano, not over the ones between', () => {
    const song = { staves: named('Flute', 'Violin') }
    expect(playersOf(song).map((player) => player.chords ?? false)).toEqual([true, false, true])
  })

  it('gives a staff added to saved players no chord symbols', () => {
    const players = playersOf(choir)
    const added = { staves: [...choir.staves, { name: 'Flute' }], leadSheet: true, players }
    expect(playersOf(added).at(-1)).not.toHaveProperty('chords')
  })

  it('makes each choir voice a section player, grouped as a choir', () => {
    expect(playersOf(choir).every((player) => player.kind === 'section')).toBe(true)
    expect(groupsOf(choir)).toEqual([
      { id: 'choir', players: ['staff0', 'staff1', 'staff2', 'staff3'], choir: true },
    ])
  })

  it('keeps saved players and derives the staves they leave', () => {
    const players = playersOf({
      ...choir,
      players: [
        {
          id: 'women',
          name: 'Women',
          kind: 'section',
          instruments: [{ instrument: 'voice', staves: ['staff0', 'staff1', 'staff9'] }],
        },
      ],
    })
    expect(players.map((player) => [player.id, playerStaves(player)])).toEqual([
      ['women', ['staff0', 'staff1']],
      ['staff2', ['staff2']],
      ['staff3', ['staff3']],
    ])
  })

  it('reads saved players, leaving out what it cannot', () => {
    expect(
      savedPlayers([
        {
          id: 'a',
          kind: 'section',
          instruments: [{ instrument: 'voice', staves: ['staff0', 'x'] }],
        },
        { id: 'a', instruments: [{ staves: ['staff1'] }] },
        { id: 'B!', instruments: [{ staves: ['staff1'] }] },
        { id: 'c', instruments: [{ staves: [] }] },
        { id: 'e', instrument: 'voice', staves: ['staff3'] },
        { id: 'd', name: 'Organ', instruments: [{ staves: ['staff2'] }], chords: true },
      ]),
    ).toEqual([
      { id: 'a', kind: 'section', instruments: [{ instrument: 'voice', staves: ['staff0'] }] },
      {
        id: 'd',
        name: 'Organ',
        kind: 'solo',
        instruments: [{ instrument: 'organ', staves: ['staff2'] }],
        chords: true,
      },
    ])
    expect(savedPlayers('none')).toBeUndefined()
  })

  it('follows its staves when staves move or go', () => {
    const players: readonly Player[] = [
      {
        id: 'a',
        kind: 'solo',
        instruments: [{ instrument: 'voice', staves: ['staff0', 'staff1'] }],
      },
      {
        id: 'b',
        kind: 'section',
        instruments: [
          {
            instrument: 'other',
            staves: ['staff2'],
            divisi: { staves: ['staff3'], changes: [{ bar: 2, parts: 2 }] },
          },
        ],
      },
    ]
    expect(
      restaffedPlayers(players, (place) => (place === 0 ? null : place - 1))?.map(playerStaves),
    ).toEqual([['staff0'], ['staff1', 'staff2']])
  })

  it('reads a player of several instruments, each with its own staves, and a divided staff', () => {
    const saved = [
      {
        id: 'flutes',
        kind: 'section',
        instruments: [
          {
            instrument: 'other',
            name: 'Flute',
            staves: ['staff0'],
            divisi: {
              staves: ['staff1', 'staff0'],
              changes: [
                { bar: 3, parts: 2 },
                { bar: 2, parts: 2 },
                { bar: 5, parts: 3 },
                { bar: 7, parts: 1 },
              ],
            },
          },
          { instrument: 'other', name: 'Piccolo', staves: ['staff2', 'staff1'] },
        ],
      },
    ]
    expect(savedPlayers(saved)).toEqual([
      {
        id: 'flutes',
        kind: 'section',
        instruments: [
          {
            instrument: 'other',
            name: 'Flute',
            staves: ['staff0'],
            divisi: {
              staves: ['staff1'],
              changes: [
                { bar: 3, parts: 2 },
                { bar: 7, parts: 1 },
              ],
            },
          },
          { instrument: 'other', name: 'Piccolo', staves: ['staff2'] },
        ],
      },
    ])
    const players = playersOf({
      staves: named('Flute', '2.', 'Piccolo'),
      leadSheet: true,
      players: savedPlayers(saved),
    })
    expect(players.map(playerStaves)).toEqual([['staff0', 'staff1', 'staff2']])
  })
})

describe('layouts', () => {
  it('has a score, a part a player, and the custom layouts', () => {
    expect(
      layoutRefs({
        ...choir,
        layouts: { custom: [{ id: 'sa', name: 'SA', players: ['staff0'] }] },
      }),
    ).toEqual(['score', 'part:staff0', 'part:staff1', 'part:staff2', 'part:staff3', 'custom:sa'])
  })

  it('prints a part with its player only, at written pitch, with multi-bar rests and a larger staff', () => {
    const part = layoutOf({ staves: named('Clarinet'), leadSheet: false }, 'part:staff0')
    expect(part).toMatchObject({
      kind: 'part',
      staves: ['staff0'],
      full: { pitch: 'written', multiRests: true, staffSize: 7.4 },
      condensed: [],
      chords: true,
    })
    const score = layoutOf({ staves: named('Clarinet') })
    expect(score.full).toMatchObject({ pitch: 'concert', multiRests: false, staffSize: 7 })
    expect(score.staves).toEqual(['staff0', 'treble', 'bass'])
  })

  it('keeps a part changed from its defaults, and only what differs', () => {
    const layouts = withLayoutFormat(undefined, 'part:staff0', {
      multiRests: false,
      pageSize: 'a5',
    })
    expect(layouts).toEqual({ parts: { staff0: { multiRests: false, pageSize: 'a5' } } })
    expect(savedSongLayouts({ parts: { staff0: { multiRests: true, pitch: 'written' } } })).toBe(
      undefined,
    )
    expect(withLayoutFormat(layouts, 'part:staff0', undefined)).toEqual({})
  })

  it('condenses a choir as SA and TB when the score asks, as Dorico does, never in a part', () => {
    expect(layoutOf(choir).condensed).toEqual([])
    const condensing = { ...choir, layouts: { score: { condense: true } } }
    expect(layoutOf(condensing).condensed).toEqual([
      ['staff0', 'staff1'],
      ['staff2', 'staff3'],
    ])
    expect(layoutOf(condensing, 'part:staff0').condensed).toEqual([])
    expect(layoutOf({ ...choir, layouts: { score: { condense: false } } }).condensed).toEqual([])
    expect(
      layoutOf({
        ...choir,
        layouts: { score: { condense: true, condenseGroups: [['staff0', 'staff1', 'staff2']] } },
      }).condensed,
    ).toEqual([['staff0', 'staff1', 'staff2']])
  })

  it('does not condense players that are not a choir unless asked', () => {
    const duet = { staves: named('Flute', 'Violin'), leadSheet: true }
    expect(layoutOf(duet).condensed).toEqual([])
    expect(
      layoutOf({
        ...duet,
        layouts: { score: { condense: true, condenseGroups: [['staff0', 'staff1']] } },
      }).condensed,
    ).toEqual([['staff0', 'staff1']])
  })
})
