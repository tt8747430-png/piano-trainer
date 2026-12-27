import { describe, expect, it } from 'vitest'
import { mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

const bar = (octave: number) =>
  `<measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>${octave > 3 ? 'G' : 'F'}</sign><line>${octave > 3 ? 2 : 4}</line></clef></attributes><note><pitch><step>C</step><octave>${octave}</octave></pitch><duration>4</duration><type>whole</type></note></measure>`

const file = (symbol: string, upper: string, lower: string) =>
  `<?xml version="1.0"?><score-partwise version="4.0"><part-list>
  <part-group type="start" number="1"><group-symbol>${symbol}</group-symbol></part-group>
  <score-part id="P1"><part-name>${upper}</part-name></score-part>
  <score-part id="P2"><part-name>${lower}</part-name></score-part>
  <part-group type="stop" number="1"/></part-list>
  <part id="P1">${bar(5)}</part><part id="P2">${bar(3)}</part></score-partwise>`

const stavesOf = (xml: string) => readMusicXml(xml).parts.map((part) => part.staves)

describe('two one-staff parts under one brace', () => {
  it.each([
    ['', ''],
    ['Piano', 'Piano'],
    ['Piano', ''],
  ])('are one keyboard, named “%s” and “%s”', (upper, lower) => {
    expect(stavesOf(file('brace', upper, lower))).toEqual([[0, 1]])
  })

  it('stay two instruments with names of their own, or under a bracket', () => {
    expect(stavesOf(file('brace', 'Flute', 'Oboe'))).toEqual([[0], [1]])
    expect(stavesOf(file('bracket', '', ''))).toEqual([[0], [1]])
  })

  it('are one keyboard in a MuseScore file too', () => {
    const part = (id: number, bracket = '') =>
      `<Part id="${id}"><Staff><StaffType group="pitched"><name>stdNormal</name></StaffType>${bracket}</Staff><trackName></trackName><Instrument id="grand-piano"><trackName></trackName></Instrument></Part>`
    const staff = (id: number) =>
      `<Staff id="${id}"><Measure><voice><TimeSig><sigN>4</sigN><sigD>4</sigD></TimeSig><Chord><durationType>whole</durationType><Note><pitch>60</pitch><tpc>14</tpc></Note></Chord></voice></Measure></Staff>`
    const mscx = `<?xml version="1.0"?><museScore version="4.20"><Score><Division>480</Division>${part(1, '<bracket type="1" span="2" col="0"/>')}${part(2)}${staff(1)}${staff(2)}</Score></museScore>`
    expect(stavesOf(mscxToMusicXml(mscx))).toEqual([[0, 1]])
  })
})
