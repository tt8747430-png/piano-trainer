import { describe, expect, it } from 'vitest'
import { personalSongId } from '@/entities/piece'
import { readChordPlayerSearch } from './chord-player-search'

describe('the chord sheet the Chord player opens from its address', () => {
  it('is a saved one, by the id it is saved under', () => {
    const sheet = personalSongId(12)
    expect(readChordPlayerSearch({ sheet }).sheet).toBe(sheet)
  })

  it.each(['sheet-4', 'song-0', 'amazing', 7])('is not %s, which names no saved sheet', (sheet) => {
    expect(readChordPlayerSearch({ sheet }).sheet).toBeUndefined()
  })
})
