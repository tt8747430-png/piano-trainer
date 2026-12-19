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

  it('reads a cue note as a small note that does not play, as Dorico’s cues', () => {
    const cued = CHORD_WITHOUT_ITS_VOICE.replace(
      "${note('C', 5, '<voice>1</voice><staff>1</staff>')}${note('C', 5, '<voice>1</voice><staff>1</staff>')}",
      '',
    ).replace(
      '<backup><duration>4</duration></backup>',
      `<note><cue/><pitch><step>E</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type><staff>1</staff></note><backup><duration>4</duration></backup>`,
    )
    const read = readMusicXml(cued)
    const cue = read.notes.find((n) => n.midi === 76)
    expect(cue?.marks).toMatchObject({ cue: true, mute: true })
    expect(read.leftOut?.notes ?? 0).toBe(0)
  })

  it('reads a French violin clef, G on the first line', () => {
    const french = CHORD_WITHOUT_ITS_VOICE.replace(
      '<staves>2</staves>',
      '<staves>2</staves><clef number="1"><sign>G</sign><line>1</line></clef>',
    )
    const read = readMusicXml(french)
    expect(JSON.stringify(read)).toContain('french-violin')
    expect(read.leftOut?.notes ?? 0).toBe(0)
  })
})

describe('a key in a church mode', () => {
  it('keeps D as the tonic of <mode>dorian</mode> with no sharps or flats', () => {
    const dorian = CHORD_WITHOUT_ITS_VOICE.replace(
      '<divisions>1</divisions>',
      '<divisions>1</divisions><key><fifths>0</fifths><mode>dorian</mode></key>',
    )
    expect(readMusicXml(dorian).key).toMatchObject({ tonic: { letter: 'D' }, mode: 'dorian' })
  })
})

describe('senza misura', () => {
  it('reads an unmeasured passage as a hidden time signature with bars as long as their notes', () => {
    const free = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes><divisions>1</divisions><time><senza-misura/></time></attributes>
      ${note('C', 5, '')}${note('D', 5, '')}${note('E', 5, '')}
    </measure>
    <measure number="2">${note('F', 5, '')}</measure>
  </part>
</score-partwise>`
    const read = readMusicXml(free)
    expect(read.timeHidden).toBe(true)
    expect(read.leftOut.timeSignatures).toBeUndefined()
    expect(read.bars.map((bar) => bar.ticks)).toEqual([3 * HALF, HALF])
  })
})
