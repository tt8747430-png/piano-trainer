import { describe, expect, it } from 'vitest'
import { chordSymbol } from '@piano/music'
import { musicXmlToMscx, mscxToMusicXml } from './mscx'
import { readMusicXml } from './read'

const museScore = (voice: string) =>
  `<museScore version="4.50"><Score><Part id="1"><Staff id="1"/><trackName>Piano</trackName></Part><Staff id="1"><Measure><voice><TimeSig><sigN>4</sigN><sigD>4</sigD></TimeSig>${voice}</voice></Measure></Staff></Score></museScore>`
const inMuseScore = (voice: string) => readMusicXml(mscxToMusicXml(museScore(voice)))

const musicXml = (bars: string) =>
  `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>3</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${bars}</measure></part></score-partwise>`
const throughMuseScore = (bars: string) =>
  readMusicXml(mscxToMusicXml(musicXmlToMscx(musicXml(bars))))

const chord = (type: string, inside = '', onNote = '') =>
  `<Chord>${inside}<durationType>${type}</durationType><Note>${onNote}<pitch>72</pitch><tpc>14</tpc></Note></Chord>`
const note = (beats: number, type: string, notations = '') =>
  `<note><pitch><step>C</step><octave>5</octave></pitch><duration>${beats * 3}</duration><voice>1</voice><type>${type}</type>${notations ? `<notations>${notations}</notations>` : ''}</note>`
const NEXT_BAR = '</voice></Measure><Measure><voice>'
const NEXT_MEASURE = '</measure><measure number="2">'
const WHOLE = chord('whole')
const BEAT = 10_080

const placed = ({ notes }: ReturnType<typeof readMusicXml>) =>
  notes.map((each) => [each.startTick / BEAT, each.durationTicks / BEAT])

const pair = (type: 'start' | 'stop') =>
  note(1, 'quarter', `<ornaments><tremolo type="${type}">3</tremolo></ornaments>`)

describe('a tremolo between two notes', () => {
  it('lasts as long as MuseScore says, not as long as it is drawn', () => {
    const half = '<durationType>half</durationType><duration>1/4</duration>'
    const two = `<Chord>${half}<TremoloTwoChord><subtype>c32</subtype></TremoloTwoChord><Note><pitch>72</pitch><tpc>14</tpc></Note></Chord><Chord>${half}<Note><pitch>76</pitch><tpc>18</tpc></Note></Chord>`
    expect(placed(inMuseScore(two + chord('half')))).toEqual([
      [0, 1],
      [1, 1],
      [2, 2],
    ])
  })

  it('is written for MuseScore in doubled values that keep their length', () => {
    const score = pair('start') + pair('stop') + note(2, 'half')
    expect(musicXmlToMscx(musicXml(score))).toContain(
      '<durationType>half</durationType><duration>1/4</duration>',
    )
    expect(placed(throughMuseScore(score))).toEqual([
      [0, 1],
      [1, 1],
      [2, 2],
    ])
  })
})

it('keeps a chord symbol a third into a beat in its place', () => {
  const harmony = (step: string, thirds: number) =>
    `<harmony><root><root-step>${step}</root-step></root><kind>major</kind><offset>${thirds}</offset></harmony>`
  const score = throughMuseScore(
    harmony('C', 0) +
      harmony('F', 4) +
      harmony('G', 8) +
      note(4, 'whole') +
      NEXT_MEASURE +
      note(4, 'whole'),
  )
  expect(placed(score)).toEqual([
    [0, 4],
    [4, 4],
  ])
  expect(score.chords.map((each) => each.startTick)).toEqual([0, 13_440, 26_880])
})

it.each([
  ['acciaccatura', true],
  ['appoggiatura', false],
  ['grace4', false],
  ['grace16', false],
  ['grace32', false],
])('draws a slash through a %s: %s', (kind, slashed) => {
  const xml = mscxToMusicXml(museScore(chord('eighth', `<${kind}/>`) + WHOLE))
  expect(xml.includes('<grace slash="yes"/>')).toBe(slashed)
})

it('keeps every finger written on a note', () => {
  const fingers = [1, 3].map((each) => `<Fingering><text>${each}</text></Fingering>`).join('')
  const [first] = inMuseScore(chord('whole', '', fingers)).notes
  expect(first).toMatchObject({ finger: 1, marks: { fingerRun: [3] } })
})

it('reads the degrees MuseScore adds to a chord', () => {
  const added =
    '<degree><degree-value>9</degree-value><degree-alter>-1</degree-alter><degree-type>add</degree-type></degree>'
  const [harmony] = inMuseScore(
    `<Harmony><root>14</root><name>7</name>${added}</Harmony>${WHOLE}`,
  ).chords
  expect(harmony?.chord && chordSymbol(harmony.chord)).toBe('C7♭9')
})

it.each(['heavy', 'heavy-heavy', 'tick', 'short', 'none', 'dashed'])(
  'keeps a %s bar line through MuseScore',
  (style) => {
    const bars = `${note(4, 'whole')}<barline location="right"><bar-style>${style}</bar-style></barline>${NEXT_MEASURE}${note(4, 'whole')}`
    expect(throughMuseScore(bars).bars[0]?.barline).toBe(
      readMusicXml(musicXml(bars)).bars[0]?.barline,
    )
    expect(throughMuseScore(bars).bars[0]?.barline).toBeDefined()
  },
)

it('takes no announced time or key for a change', () => {
  const announced =
    '<KeySig><concertKey>2</concertKey><isCourtesy>1</isCourtesy></KeySig><TimeSig><isCourtesy>1</isCourtesy><sigN>3</sigN><sigD>4</sigD></TimeSig>'
  const [, second] = inMuseScore(WHOLE + announced + NEXT_BAR + WHOLE).bars
  expect(second?.meter).toBeUndefined()
  expect(second?.key).toBeUndefined()
})

it('reads a MuseScore key without a tonic as the open key', () => {
  expect(inMuseScore(`<KeySig><custom>1</custom></KeySig>${WHOLE}`).key?.open).toBe(true)
})

it('reads a dynamic written on its note', () => {
  const [first] = readMusicXml(musicXml(note(4, 'whole', '<dynamics><f/></dynamics>'))).notes
  expect(first?.marks?.dynamic).toBe('f')
})
