import { expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { readSong } from '../testing/read-song'
import { musicXmlOf } from './music-xml-of'
import { songOfMusicXml } from './song-of-music-xml'

const NAMES = { title: 'Held', headings: [], staffNames: [], piano: 'Piano' }

const music = (rh: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  hands: { rh, lh: 'r/4 | r/4' },
})

const xmlOf = (rh: string) => musicXmlOf(music(rh), NAMES)

const HELD = 'r/3 D4/2 | Bb4/1[stacc] r/3'

it('writes a mark on the note struck over a held one', () => {
  const marked = xmlOf(HELD)
    .split('<note')
    .filter((note) => note.includes('<staccato/>'))
  expect(marked).toHaveLength(1)
  expect(marked[0]).toContain('<step>B</step>')
})

it.each([HELD, 'r/3 D4+F4/2 | Bb4/1[acc] r/3', 'r/3 D4/2[stacc] | Bb4/1 r/3'])(
  'reads its own file back with the marks where they were: %s',
  (rh) => {
    const again = readSong(songOfMusicXml(xmlOf(rh), 'held.musicxml')).song.music
    expect(writeDraft(readDraft(again)).hands?.rh).toBe(writeDraft(readDraft(music(rh))).hands?.rh)
  },
)
