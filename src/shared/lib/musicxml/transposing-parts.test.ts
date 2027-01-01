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
