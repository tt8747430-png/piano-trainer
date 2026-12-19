import { describe, expect, it } from 'vitest'
import { instrumentsOfPlayers } from './instruments-step'
import { sharedMusicInBars } from './sections-step'

const SONG = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C'] } as const

describe('the step that gives each player its instruments', () => {
  it('makes a player’s instrument and staves its one instrument, in the song and in its versions', () => {
    const players = [{ id: 'alto', kind: 'section', instrument: 'voice', staves: ['staff1'] }]
    const held = [
      { id: 'alto', kind: 'section', instruments: [{ instrument: 'voice', staves: ['staff1'] }] },
    ]
    const body = {
      ...SONG,
      players,
      versions: [{ id: 'choir', name: { en: 'Choir', ru: 'Хор' }, music: { ...SONG, players } }],
    }
    expect(instrumentsOfPlayers(body)).toEqual({
      ...body,
      players: held,
      versions: [{ ...body.versions[0], music: { ...SONG, players: held } }],
    })
  })

  it('leaves players that already hold instruments, and songs without players, as they are', () => {
    const held = { ...SONG, players: [{ id: 'p', kind: 'solo', instruments: [] }] }
    expect(instrumentsOfPlayers(held)).toEqual(held)
    expect(instrumentsOfPlayers(SONG)).toEqual(SONG)
  })

  it('runs on shared songs read from before the step', () => {
    expect(
      sharedMusicInBars({ ...SONG, players: [{ id: 'p', kind: 'solo', staves: ['treble'] }] }),
    ).toMatchObject({ players: [{ id: 'p', kind: 'solo', instruments: [{ staves: ['treble'] }] }] })
  })
})
