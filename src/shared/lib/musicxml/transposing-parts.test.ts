import { expect, it } from 'vitest'
import { printedChord, keySignature } from '@piano/music'
import { mscxToMusicXml, musicXmlToMscx } from './mscx'
import { readMusicXml } from './read'

const ON = '<Style><concertPitch>1</concertPitch></Style>'

const mscx = ({
  name = 'B♭ Clarinet',
  transposes = '<transposeDiatonic>-1</transposeDiatonic><transposeChromatic>-2</transposeChromatic>',
  style = '',
  key = '<accidental>0</accidental>',
  root = 14,
  clef = '',
} = {}) => `<?xml version="1.0" encoding="UTF-8"?>
<museScore version="3.02"><Score><Division>480</Division>${style}
<Part><Staff id="1"><StaffType group="pitched"/></Staff>
<Instrument><longName>${name}</longName>${transposes}${clef}</Instrument></Part>
<Staff id="1"><Measure><voice><KeySig>${key}</KeySig><TimeSig><sigN>4</sigN><sigD>4</sigD></TimeSig>
<Harmony><root>${root}</root></Harmony>
<Chord><durationType>whole</durationType><Note><pitch>70</pitch><tpc>12</tpc><tpc2>14</tpc2></Note></Chord>
</voice></Measure></Staff></Score></museScore>`

const heard = (xml: string) => {
  const score = readMusicXml(xml)
  return {
    midi: score.notes.map((note) => note.midi),
    fifths: keySignature(score.key),
    chords: score.chords.map(({ chord }) => chord && printedChord(chord)),
    staff: score.staves[0]?.transposition,
    asked: score.named.length,
  }
}

const CLARINET = { midi: [70], fifths: -2, chords: ['B♭'], staff: 2, asked: 0 }

it.each([
  ['a key and a chord symbol at written pitch', mscx(), undefined, CLARINET],
  [
    'a key and a chord symbol at concert pitch',
    mscx({ style: ON, key: '<accidental>-2</accidental>', root: 12 }),
    undefined,
    CLARINET,
  ],
  [
    'the concert key of MuseScore 4, its style in a file of its own',
    mscx({ key: '<concertKey>-2</concertKey><actualKey>0</actualKey>', root: 12 }),
    `<museScore version="4.70">${ON}</museScore>`,
    CLARINET,
  ],
  [
    'a horn in F',
    mscx({
      name: 'Horn in F',
      transposes:
        '<transposeDiatonic>-4</transposeDiatonic><transposeChromatic>-7</transposeChromatic>',
      key: '<accidental>-1</accidental>',
      root: 13,
    }),
    undefined,
    { ...CLARINET, staff: 7 },
  ],
  [
    'a guitar, which its clef already sets an octave lower',
    mscx({
      name: 'Guitar',
      transposes:
        '<transposeDiatonic>-7</transposeDiatonic><transposeChromatic>-12</transposeChromatic>',
      clef: '<concertClef>G8vb</concertClef><transposingClef>G</transposingClef>',
      key: '<concertKey>-2</concertKey>',
      root: 12,
    }),
    undefined,
    { ...CLARINET, staff: undefined },
  ],
])('reads a MuseScore part at its sounding pitch: %s', (_, source, style, expected) => {
  expect(heard(mscxToMusicXml(source, style))).toEqual(expected)
})

const musicXml = (concert: boolean) => {
  const [fifths, root, rootAlter, step, alter] = concert
    ? [-2, 'B', -1, 'B', -1]
    : [0, 'C', 0, 'C', 0]
  return `<score-partwise version="4.0">${concert ? '<defaults><concert-score/></defaults>' : ''}
<part-list><score-part id="P1"><part-name>Clarinet in B♭</part-name></score-part></part-list>
<part id="P1"><measure number="1">
<attributes><divisions>1</divisions><key><fifths>${fifths}</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time>
<transpose><diatonic>-1</diatonic><chromatic>-2</chromatic></transpose></attributes>
<harmony><root><root-step>${root}</root-step><root-alter>${rootAlter}</root-alter></root><kind>major</kind></harmony>
<note><pitch><step>${step}</step><alter>${alter}</alter><octave>${concert ? 4 : 5}</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note>
</measure></part></score-partwise>`
}

it.each([
  ['concert', true],
  ['written', false],
])('reads a chord symbol of a transposing part in a score at %s pitch', (_, concert) => {
  expect(heard(musicXml(concert))).toEqual(CLARINET)
})

it('reads a grace note of a transposing part at its sounding pitch and spelling', () => {
  const grace =
    '<note><grace/><pitch><step>D</step><octave>5</octave></pitch><voice>1</voice><type>eighth</type></note>'
  const score = readMusicXml(musicXml(false).replace('<note>', `${grace}<note>`))

  expect(score.notes[0]?.marks?.grace).toEqual([
    { midi: 72, spelled: { letter: 'C', accidental: 0 }, appoggiatura: true },
  ])
})

it.each([
  ['concert', true],
  ['written', false],
])('writes a score at %s pitch for MuseScore as its transposing instrument', (_, concert) => {
  const written = musicXmlToMscx(musicXml(concert))

  for (const part of [
    '<transposeDiatonic>-1</transposeDiatonic><transposeChromatic>-2</transposeChromatic>',
    '<concertKey>-2</concertKey><actualKey>0</actualKey>',
    '<root>14</root>',
    '<pitch>70</pitch><tpc>12</tpc><tpc2>14</tpc2>',
  ])
    expect(written).toContain(part)
  expect(heard(mscxToMusicXml(written))).toEqual(CLARINET)
})

it('reads a double bass in a concert score an octave below its written notes', () => {
  const bass = musicXml(true).replace(
    '<diatonic>-1</diatonic><chromatic>-2</chromatic>',
    '<diatonic>0</diatonic><chromatic>0</chromatic><octave-change>-1</octave-change>',
  )
  expect(heard(bass)).toEqual({ ...CLARINET, midi: [58], staff: 12 })
})

const printedFor = (name: string, clef: string) => {
  const score =
    readMusicXml(`<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>${name}</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions><clef><sign>${clef}</sign></clef></attributes>
<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note></measure></part></score-partwise>`)
  return [(score.notes[0]?.midi ?? 0) - 72, score.named[0]?.key]
}

it.each([
  ['Horn', 'G', -7, 'F'],
  ['Horn in F', 'G', -7, 'F'],
  ['Horn in E♭', 'G', -9, 'E♭'],
  ['Horn in D', 'G', -10, 'D'],
  ['Horn in C', 'G', -12, 'C'],
  ['Horns in A♭', 'G', -4, 'A♭'],
  ['Horn in B♭ alto', 'G', -2, 'B♭'],
  ['Horn in B♭ basso', 'G', -14, 'B♭'],
  ['Cor Anglais', 'G', -7, 'F'],
  ['Tenor Horn', 'G', -9, 'E♭'],
  ['Trumpet', 'G', -2, 'B♭'],
  ['Trumpet in F', 'G', 5, 'F'],
  ['E Trumpet', 'G', 4, 'E'],
  ['Trumpet in C', 'G', 0, undefined],
  ['Piccolo Trumpet in A', 'G', 9, 'A'],
  ['Piccolo Trumpet', 'G', 10, 'B♭'],
  ['Bass Trumpet', 'G', -14, 'B♭'],
  ['Bass Trumpet in E♭', 'G', -9, 'E♭'],
  ['Cornet in E♭', 'G', 3, 'E♭'],
  ['Flugelhorn', 'G', -2, 'B♭'],
  ['B-flat Clarinet', 'G', -2, 'B♭'],
  ['Clarinet in A♭', 'G', 8, 'A♭'],
  ['E♭ Clarinet', 'G', 3, 'E♭'],
  ['Alto Clarinet', 'G', -9, 'E♭'],
  ['E♭ Alto Clarinet', 'G', -9, 'E♭'],
  ['Bass Clarinet', 'G', -14, 'B♭'],
  ['Bass Clarinet in B♭', 'F', -2, 'B♭'],
  ['Bass Clarinet in A', 'G', -15, 'A'],
  ['Contra-alto Clarinet', 'G', -21, 'E♭'],
  ['Contrabass Clarinet', 'G', -26, 'B♭'],
  ['Euphonium', 'G', -14, 'B♭'],
  ['Euphonium in B♭', 'F', 0, undefined],
  ['Baritone Horn', 'G', -14, 'B♭'],
  ['Baritone', 'G', 0, undefined],
  ['Alto Flute', 'G', -5, 'G'],
  ['Alto Sax', 'G', -9, 'E♭'],
  ['Saxophone in E♭', 'G', -9, 'E♭'],
  ['Baritone Saxophone', 'G', -21, 'E♭'],
  ['Bass Saxophone', 'G', -26, 'B♭'],
])(
  'sounds a part named %s, in the %s clef, %i semitones from its notes',
  (name, clef, ...heard) => {
    expect(printedFor(name, clef)).toEqual(heard)
  },
)

const onTwoStaves = (attributes: string, upper: string, lower: string) => {
  const note = (pitch: string, staff: number) =>
    `<note><pitch>${pitch}<octave>5</octave></pitch><duration>4</duration><voice>${staff}</voice><type>whole</type><staff>${staff}</staff></note>`
  return `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Duo</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions>${attributes}</attributes>
${note(upper, 1)}<backup><duration>4</duration></backup>${note(lower, 2)}</measure></part></score-partwise>`
}
const D5 = '<step>D</step>'
const E_FLAT_5 = '<step>E</step><alter>-1</alter>'
const keyed = (fifths: number, staff: number) =>
  `<key number="${staff}"><fifths>${fifths}</fifths></key>`
const transposed = (chromatic: number, staff: number) =>
  `<transpose number="${staff}"><chromatic>${chromatic}</chromatic></transpose>`

it.each([
  [
    'each transposing its own way',
    onTwoStaves(
      `${keyed(2, 1)}${keyed(-3, 2)}<staves>2</staves>${transposed(-2, 1)}${transposed(-3, 2)}`,
      D5,
      E_FLAT_5,
    ),
    { fifths: 0, staves: [2, 3], leftOut: {} },
  ],
  [
    'only the lower transposing',
    onTwoStaves(
      `${keyed(0, 1)}${keyed(2, 2)}<staves>2</staves>${transposed(-2, 2)}`,
      '<step>C</step>',
      D5,
    ),
    { fifths: 0, staves: [undefined, 2], leftOut: {} },
  ],
  [
    'in two keys',
    onTwoStaves(
      `${keyed(0, 1)}${keyed(4, 2)}<staves>2</staves>`,
      '<step>C</step>',
      '<step>C</step>',
    ),
    { fifths: 0, staves: [undefined, undefined], leftOut: { keys: 1 } },
  ],
])('reads two staves of one part, %s', (_, source, expected) => {
  const score = readMusicXml(source)
  expect(score.notes.map(({ midi, spelled }) => [midi, spelled.letter])).toEqual([
    [72, 'C'],
    [72, 'C'],
  ])
  expect({
    fifths: keySignature(score.key),
    staves: score.staves.map((staff) => staff.transposition),
    leftOut: score.leftOut,
  }).toEqual(expected)
  expect(
    readMusicXml(mscxToMusicXml(musicXmlToMscx(source))).notes.map(({ midi }) => midi),
  ).toEqual([72, 72])
})
