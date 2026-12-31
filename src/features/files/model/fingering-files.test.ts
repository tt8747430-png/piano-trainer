import { describe, expect, it } from 'vitest'
import { writeDraft, readDraft, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf, type SongFileNames } from './music-xml-of'

const NAMES: SongFileNames = { title: 'Fingers', headings: [], staffNames: [], piano: 'Piano' }

const fingered = (rh: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  hands: { rh, lh: 'C3/4' },
})

const SHAPES = 'C5^3/1[fto:2] D5^2/1[falt:3] E5^2/1[frun:343] F5^4/1[fed]'
const LATER = 'C5^5/4[fto:4,ftoat:2,fring]'

describe('fingerings kept', () => {
  it.each([SHAPES, LATER])('in a saved song: %s', (rh) => {
    const song = writeDraft(readDraft(fingered(rh)))
    expect(song.hands?.rh).toBe(rh)
  })

  it('in a MusicXML file, a substitution and an alternative named as such', () => {
    const xml = musicXmlOf(fingered(SHAPES), NAMES)
    expect(xml).toContain('<fingering substitution="yes">2</fingering>')
    expect(xml).toContain('<fingering alternate="yes">3</fingering>')
    expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).hands?.rh).toBe(SHAPES)
  })
})
