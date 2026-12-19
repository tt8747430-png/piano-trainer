import { describe, expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const LOUD: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes: 'C5/2[vel:110] D5/2' }],
  leadSheet: true,
}

describe('a note’s velocity in MusicXML', () => {
  it('is written as the note’s dynamics, a share of forte, and read back', () => {
    const xml = musicXmlOf(LOUD, { title: 'Loud', headings: [], staffNames: [], piano: 'Piano' })
    expect(xml).toContain('dynamics="122"')
    expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes).toBe(
      'C5/2[vel:110] D5/2',
    )
  })
})
