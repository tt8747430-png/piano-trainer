import { describe, expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf, type SongFileNames } from './music-xml-of'

const NAMES: SongFileNames = { title: 'Rests', headings: [], staffNames: [], piano: 'Piano' }

const MARKED: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [{ notes: 'C5/2 r/2[p,ferm] | r/4[mf]' }],
  leadSheet: true,
}

describe('marks on rests in MusicXML', () => {
  it('writes a rest’s dynamic and fermata, and reads them back onto the rest', () => {
    const xml = musicXmlOf(MARKED, NAMES)
    expect(xml).toContain('<p/>')
    expect(xml).toContain('<mf/>')
    expect(xml).toMatch(/<rest\/>[\s\S]*?<fermata/)
    const again = writeDraft(draftOfScore(readMusicXml(xml)).draft)
    expect(again.staves?.[0]?.notes).toMatch(/r\/2\[[^\]]*p[^\]]*\]/)
    expect(again.staves?.[0]?.notes).toMatch(/r\/4\[mf\]/)
  })
})
