import { describe, expect, it } from 'vitest'
import { readMusicXml } from './read'

const HALF = 20_160

const note = (step: string, octave: number, extra: string) =>
  `<note><pitch><step>${step}</step><octave>${octave}</octave></pitch><duration>2</duration>${extra}<type>half</type></note>`

const CHORD_WITHOUT_ITS_VOICE = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves></attributes>
      ${note('C', 5, '<voice>1</voice><staff>1</staff>')}${note('C', 5, '<voice>1</voice><staff>1</staff>')}
      <backup><duration>4</duration></backup>
      <forward><duration>2</duration><voice>2</voice><staff>2</staff></forward>
      ${note('D', 1, '<voice>2</voice><staff>2</staff>')}
      ${note('D', 2, '<chord/><staff>2</staff>')}
    </measure>
  </part>
</score-partwise>`

describe('readMusicXml', () => {
  it('puts a chord note written without its voice in the voice of the note it joins', () => {
    const low = readMusicXml(CHORD_WITHOUT_ITS_VOICE).notes.filter((n) => n.midi < 48)
    expect(low.map((n) => [n.midi, n.startTick, n.durationTicks, n.voice])).toEqual([
      [26, HALF, HALF, low[0]?.voice],
      [38, HALF, HALF, low[0]?.voice],
    ])
  })
})
