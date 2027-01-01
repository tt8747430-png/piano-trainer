import { expect, it } from 'vitest'
import { onlineLinkOf } from './chord-tracks'
import { PIECES_STEPS } from './steps'

it('keeps what two people last agreed on for a shared sheet, now with its tempo and style', () => {
  const link = { id: '00000000-0000-4000-8000-000000000001', mine: true, canEdit: true }
  const song = { id: 'song-1', band: { style: 'pop' }, flows: [{ id: 'f1', music: { tempo: 90 } }] }
  const sent = { ...link, revision: 2, unsent: false }
  const unsent = { ...sent, unsent: true, agreed: 'C 4/4; verse: C' }
  const carried = PIECES_STEPS[53]({
    songs: [song],
    chordTracks: { links: { 'song-1': unsent, 'song-2': sent } },
  })
  const agreed = { body: 'C 4/4; verse: C', style: 'pop', tempo: 90 }
  expect(carried).toEqual({
    songs: [song],
    chordTracks: { links: { 'song-1': { ...unsent, agreed }, 'song-2': sent } },
  })
  expect(onlineLinkOf({ ...unsent, agreed })).toEqual({ ...unsent, agreed })
})
