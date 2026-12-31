import { expect, it } from 'vitest'
import { readDraft, writeDraft } from './draft'
import { addFlow, focusFlow, moveFlow, savedMusic } from './flows'
import type { PieceMusic } from './music'
import { musicOfSaved } from './saved-music'

const SONG: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ name: 'Flute', clef: 'treble', notes: 'r/4' }],
  hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'r/4' },
  lyrics: ['Glo- ry be to'],
  lyricsOn: 'rh',
}

const editedAndReopened = (music: PieceMusic): PieceMusic => {
  const saved: unknown = JSON.parse(JSON.stringify(savedMusic(writeDraft(readDraft(music)))))
  const read = musicOfSaved(saved)
  if (!read) throw new Error('Nothing was read')
  return focusFlow(read, 'f1')
}

it.each([
  ['the song has one movement', SONG],
  ['a movement without words is in view', addFlow(SONG)],
  ['a movement without words comes first', moveFlow(addFlow(SONG), 'f1', 1)],
])('words stay on the staff they belong to when %s', (_, music) => {
  const { lyrics, lyricsOn } = editedAndReopened(music)
  expect({ lyrics, lyricsOn }).toEqual({ lyrics: SONG.lyrics, lyricsOn: 'rh' })
})
