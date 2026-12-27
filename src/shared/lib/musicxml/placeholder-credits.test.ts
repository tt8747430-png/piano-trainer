import { describe, expect, it } from 'vitest'
import { readMusicXml } from './read'

const score = (title: string, composer: string, lyricist: string) =>
  readMusicXml(`<?xml version="1.0"?><score-partwise version="4.0">
  <work><work-title>${title}</work-title></work>
  <identification><creator type="composer">${composer}</creator><creator type="lyricist">${lyricist}</creator></identification>
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>
  <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>whole</type></note></measure></part>
</score-partwise>`)

describe("a notation program's own words where a name was never filled in", () => {
  it.each([
    ['Composer / arranger', 'Lyricist'],
    ['Komponist / Arrangeur', 'Textdichter'],
    ['Композитор / аранжировщик', 'Автор слов'],
  ])('leaves out %s and %s', (composer, lyricist) => {
    const read = score('Untitled score', composer, lyricist)
    expect(read).not.toHaveProperty('composer')
    expect(read).not.toHaveProperty('lyricist')
    expect(read).not.toHaveProperty('title')
  })

  it('keeps a real name, with its role written beside it too', () => {
    const read = score('Evening song', 'Composer: Anna Berg', 'J. Arranger')
    expect(read).toMatchObject({
      title: 'Evening song',
      composer: 'Composer: Anna Berg',
      lyricist: 'J. Arranger',
    })
  })
})
