import { describe, expect, it } from 'vitest'
import { bandsPlayThePiano } from './band-sound-step'

const band = { style: 'gospel-1', piano: { on: true, level: 80 }, volume: 80 }

describe('the pieces save, version 48 to 49', () => {
  it('plays the keyboard part of every song and of the chord track in hand on the piano', () => {
    expect(
      bandsPlayThePiano({
        songs: [{ id: 'song-1', band }, { id: 'song-2' }],
        chordTracks: { inHand: { key: 'C', band }, drafts: {} },
        nextSong: 3,
      }),
    ).toEqual({
      songs: [{ id: 'song-1', band: { ...band, sound: 'piano' } }, { id: 'song-2' }],
      chordTracks: { inHand: { key: 'C', band: { ...band, sound: 'piano' } }, drafts: {} },
      nextSong: 3,
    })
  })

  it('keeps a sound already chosen', () => {
    const chosen = { ...band, sound: 'organ' }
    expect(bandsPlayThePiano({ songs: [{ band: chosen }] })).toEqual({ songs: [{ band: chosen }] })
  })

  it('leaves a save it cannot read as it is', () => {
    expect(bandsPlayThePiano('broken')).toBe('broken')
  })
})
