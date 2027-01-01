import { expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf, type SongFileNames } from './music-xml-of'

const NAMES: SongFileNames = { title: 'Pedals', headings: [], staffNames: [], piano: 'Piano' }

const PEDALLED: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  hands: { rh: 'C5/4 | D5/4', lh: 'C3/4 | G3/4' },
  pedal: 'down@0 sost-down@0 una-down@0 up@4 una-up@4 sost-up@6',
}

it('writes the sostenuto and una corda pedals to MusicXML and reads each back as itself', () => {
  const xml = musicXmlOf(PEDALLED, NAMES)
  expect(xml).toContain('type="sostenuto"')
  expect(xml).toContain('soft-pedal="yes"')
  const again = writeDraft(draftOfScore(readMusicXml(xml)).draft)
  expect(again.pedal).toBe(PEDALLED.pedal)
})

it('writes the piano’s pedal under the piano, not under the instrument below it', () => {
  const xml = musicXmlOf(
    { ...PEDALLED, pianoAt: 1, staves: [{ notes: 'E5/4 | E5/4' }, { notes: 'C3/4 | C3/4' }] },
    { ...NAMES, staffNames: ['Flute', 'Cello'] },
  )
  const parts = xml.split('<part id=').slice(1)
  expect(parts.map((part) => part.includes('<pedal '))).toEqual([false, true, false])
})
