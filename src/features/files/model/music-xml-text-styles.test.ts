import { describe, expect, it } from 'vitest'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx, readMusicXml } from '@/shared/lib/musicxml'
import { musicXmlOf, type SongFileNames } from './music-xml-of'
import { draftOfScore } from './draft-of-score'

const NAMES: SongFileNames = { title: 'Styles', headings: [], staffNames: [], piano: 'Piano' }

const STYLED: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C C'],
  staves: [
    {
      notes:
        'C5/2[txt:with%20joy,tchar:character.bold-italic] D5/2[txt:Coda,tpara:paragraph.flowtitle] | E5/4[txt:a,tchar:character.underline-strikethrough]',
    },
  ],
  leadSheet: true,
}

describe('text styles in MusicXML', () => {
  it('writes a text’s weight, style, decorations, size and justification, and reads them back', () => {
    const xml = musicXmlOf(STYLED, NAMES)
    expect(xml).toContain('font-weight="bold" font-style="italic"')
    expect(xml).toMatch(/<words[^>]*font-size="16"[^>]*justify="center"[^>]*>Coda</)
    expect(xml).toMatch(/<words[^>]*underline="1"[^>]*line-through="1"[^>]*>a</)
    const notes = writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes ?? ''
    expect(notes).toContain('txt:with%20joy,tchar:character.bold-italic')
    expect(notes).toContain('txt:Coda,tpara:paragraph.flowtitle')
    expect(notes).toContain('txt:a,tchar:character.underline-strikethrough')
  })

  it('keeps the box a text’s style draws', () => {
    const boxed = 'txt:Tacet,tpara:paragraph.tacet'
    const xml = musicXmlOf({ ...STYLED, staves: [{ notes: `C5/4[${boxed}] | E5/4` }] }, NAMES)
    expect(xml).toMatch(/<words[^>]*enclosure="rectangle"[^>]*>Tacet</)
    expect(writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes).toContain(
      `C5/4[${boxed}]`,
    )
  })

  it('keeps the style of some letters of a text, in MuseScore’s files too', () => {
    const word = 'txt:with%20joy%20now,tchar:character.bold@5-8'
    const xml = musicXmlOf({ ...STYLED, staves: [{ notes: `C5/2[${word}] D5/2 | E5/4` }] }, NAMES)
    const notesIn = (file: string) =>
      writeDraft(draftOfScore(readMusicXml(file)).draft).staves?.[0]?.notes ?? ''
    expect(notesIn(xml)).toContain(word)
    expect(notesIn(mscxToMusicXml(musicXmlToMscx(xml)))).toContain(word)
  })
})
