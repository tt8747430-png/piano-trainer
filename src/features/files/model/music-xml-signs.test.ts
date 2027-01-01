import { expect, it } from 'vitest'
import { TICKS_PER_BEAT, type Clef } from '@piano/music'
import { writeDraft, type PieceMusic } from '@/entities/piece'
import { mscxToMusicXml, musicXmlToMscx, readMusicXml } from '@/shared/lib/musicxml'
import { draftOfScore } from './draft-of-score'
import { musicXmlOf } from './music-xml-of'

const music = (notes: string): PieceMusic => ({
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C'],
  staves: [{ notes }],
  leadSheet: true,
})
const xmlOf = (notes: string) =>
  musicXmlOf(music(notes), { title: 'Signs', headings: [], staffNames: [], piano: 'Piano' })
const readBack = (xml: string) =>
  writeDraft(draftOfScore(readMusicXml(xml)).draft).staves?.[0]?.notes

it.each([
  ['a trill line', 'C5/1[tr~] D5/1[tr~] E5/2'],
  ['a trill line on one note', 'C5/1[tr~] D5/1 E5/2'],
  ['a feathered beam', 'C5/.5[facc] D5/.5 E5/1 F5/2'],
  ['a text for the whole system', 'C5/2[txt:abc,systext] D5/2'],
  ['an editorial dynamic', 'C5/2[dyned,p] D5/2'],
  ['words before a dynamic', 'C5/2[dw:sempre,dynwf,p] D5/2'],
  ['words before a dynamic in brackets', 'C5/2[dw:sempre,dyned,dynwf,p] D5/2'],
  ['a tremolo of five strokes between two notes', 'C5/2[ftrem5] D5/2'],
  ['a beam that starts anew', 'C5/.5 D5/.5[beamstart] E5/.5 F5/.5 G5/2'],
  ['a note without its beam', 'C5/.5 D5/.5[nobeam] E5/.5 F5/.5 G5/2'],
  ['a beam over the middle of the bar', 'C5/1 D5/.5 E5/.5 F5/.5[beam] G5/.5 A5/1'],
  ['the bar’s usual beams', 'C5/.5 D5/.5 E5/.5 F5/.5 G5/.25 A5/.25 G5/.5 F5/1'],
  ['a turned stem', 'C5/1[stem^] D5/1 E5/2'],
  ['a bracket open at the end', 'C5/2[bkt<] D5/2'],
  ['a bracket open at the start', 'C5/2[bkt>] D5/2'],
  ['a line with an arrow', 'C5/2[ln>] D5/2'],
  ['a baroque ornament', 'C5/2[baroque-turn-trill-bach] D5/2'],
  ['a slash on the beat', 'C5/1[slash] D5/1 E5/2'],
  ['a straight glissando', 'C5/2[gliss] D5/2'],
  ['a wavy glissando', 'C5/2[gliss~] D5/2'],
  ['a glissando from a tied note', 'C5/2.5[gliss~] D5/1.5'],
  ['a curved arpeggio', 'C5/2[arp(] D5/2'],
  ['a non arpeggio bracket', 'C5/2[nonarp] D5/2'],
  ['a thick line', 'C5/2[lnthick] D5/2'],
  ['a widening wedge', 'C5/2[lnwiden] D5/2[lnwiden]'],
  ['words on a line', 'C5/2[ln-,lnw:sim.] D5/2'],
  ['a tempo word on a line', 'C5/2[ln-,lnw:rit.] D5/2'],
  ['words in the middle of a thick line', 'C5/2[lnthick,lnw:m.d.,lnw-middle] D5/2'],
  ['words at the end of a bracket', 'C5/2[bkt,lnw:sim.,lnw-end] D5/2'],
  ['a brace before a chord', 'C5+E5/2[up:brace-left] D5/2'],
  ['a dashed bracket after a chord', 'C5+E5/2[up:upright-dashed-bracket-right] D5/2'],
  ['a long fall', 'C5/2[fall-long] D5/2'],
  ['a short doit', 'C5/2[doit-short] D5/2'],
  ['a wavy scoop', 'C5/2[scoop-wavy] D5/2'],
  ['a straight plop', 'C5/2[plop-straight] D5/2'],
  ['an accidental in round brackets', 'C#5?/2 D5?/2'],
  ['an accidental in square brackets', 'C#5??/2 D5??/2'],
])('carries %s through MusicXML', (_, notes) => {
  expect(readBack(xmlOf(notes))).toBe(notes)
})

const throughMuseScore = (notes: string) => readBack(mscxToMusicXml(musicXmlToMscx(xmlOf(notes))))

it.each([
  ['a dynamic with its qualifier', 'C5/2[dq:subito,p] D5/2'],
  ['a qualifier after its dynamic', 'C5/2[dq:possibile,p] D5/2'],
  ['a dynamic of two levels', 'C5/2[mfpp] D5/2'],
  ['an editorial dynamic', 'C5/2[dyned,p] D5/2'],
  ['words before a dynamic', 'C5/2[dw:sempre,dynwf,p] D5/2'],
  ['words before a dynamic in brackets', 'C5/2[dw:sempre,dyned,dynwf,p] D5/2'],
  ['a text in a box', 'C5/2[txt:abc,boxed] D5/2'],
  ['a text for the whole system', 'C5/2[txt:abc,systext] D5/2'],
  ['a cross notehead', 'C5/2[head:cross] D5/2'],
  ['a quarter tone up', 'C5/2[qtr^] D5/2'],
  ['a quarter tone down', 'C5/2[qtrv] D5/2'],
  ['a beam that starts anew', 'C5/.5 D5/.5[beamstart] E5/.5 F5/.5 G5/2'],
  ['a note without its beam', 'C5/.5 D5/.5[nobeam] E5/.5 F5/.5 G5/2'],
  ['the bar’s usual beams', 'C5/.5 D5/.5 E5/.5 F5/.5 G5/.25 A5/.25 G5/.5 F5/1'],
  ['a red note', 'C5/2[ink:red] D5/2'],
  ['a cue note', 'C5/2[cue] D5/2'],
  ['a note without a stem', 'C5/2[nostem] D5/2'],
  ['a silent note', 'C5/2[mute] D5/2'],
  ['a straight glissando', 'C5/2[gliss] D5/2'],
  ['a wavy glissando', 'C5/2[gliss~] D5/2'],
  ['a glissando from a tied note', 'C5/2.5[gliss~] D5/1.5'],
  ['a non arpeggio bracket', 'C5/2[nonarp] D5/2'],
  ['a thick line', 'C5/2[lnthick] D5/2'],
  ['a doit', 'C5/2[doit] D5/2'],
  ['a wavy fall', 'C5/2[fall-wavy] D5/2'],
  ['a straight scoop', 'C5/2[scoop-straight] D5/2'],
  ['a dashed bracket', 'C5/2[bkt-] D5/2'],
  ['words on a line', 'C5/2[ln-,lnw:sim.] D5/2'],
  ['words at the end of a bracket', 'C5/2[bkt,lnw:sim.,lnw-end] D5/2'],
  ['a passage three octaves up', 'C5/2[22ma] D5/2'],
  ['a long mordent', 'C5/2[longmord] D5/2'],
  ['a bracket open at the end', 'C5/2[bkt<] D5/2'],
  ['a bracket open at the start', 'C5/2[bkt>] D5/2'],
  ['a baroque ornament', 'C5/2[baroque-turn-trill-bach] D5/2'],
  ['a turn with a slash', 'C5/2[sturn] D5/2'],
  ['a buzz roll', 'C5/2[buzz] D5/2'],
  ['an accidental in round brackets', 'C#5?/2 D5?/2'],
  ['an accidental in square brackets', 'C#5??/2 D5??/2'],
])('carries %s through a MuseScore file', (_, notes) => {
  expect(throughMuseScore(notes)).toBe(notes)
})

it('writes a notehead in square brackets with the round ones MusicXML has, and reads it back square', () => {
  const notes = 'C5/2[head:square-bracketed] D5/2'
  const xml = xmlOf(notes)
  expect(xml).toContain('<notehead parentheses="yes">normal</notehead>')
  expect(readBack(xml)).toBe(notes)
})

it('writes a turned stem for MuseScore', () => {
  expect(musicXmlToMscx(xmlOf('C5/2[stem^] D5/2'))).toContain('<StemDirection>up</StemDirection>')
})

it('writes a trill line as a trill and its wavy line', () => {
  const xml = xmlOf('C5/1[tr~] D5/1[tr~] E5/2')
  expect(
    xml
      .match(/<trill-mark|<wavy-line[^>]*type="\w+"/g)
      ?.map((each) => each.replace(/ .*type/, ' type')),
  ).toEqual(['<trill-mark', '<wavy-line type="start"', '<wavy-line type="stop"'])
})

it('beams by the beat when the file does so throughout', () => {
  const byBeat = 'C5/.5 D5/.5 E5/.5[beamstart] F5/.5 G5/.5 A5/.5 G5/.5[beamstart] F5/.5'
  const { draft } = draftOfScore(readMusicXml(xmlOf(byBeat)))
  expect(draft.notation.beams).toBe('beat')
  expect(writeDraft(draft).staves?.[0]?.notes).not.toContain('beamstart')
})

it('leaves the stems of another app’s file to the rules', () => {
  const other = xmlOf('C5/1[stem^] D5/1 E5/2').replace('Piano Trainer', 'Another app')
  expect(readBack(other)).toBe('C5/1 D5/1 E5/2')
})

const barsBack = (lines: readonly string[], again: (xml: string) => string = (xml) => xml) => {
  const xml = musicXmlOf(
    { ...music('C5/4 D5/4 E5/4 F5/4 G5/4'), lines: [...lines] },
    { title: 'Bars', headings: [], staffNames: [], piano: 'Piano' },
  )
  return readMusicXml(again(xml)).bars.map(({ uncounted, numberFrom }) => numberFrom ?? !uncounted)
}

it.each([
  ['MusicXML', undefined],
  ['a MuseScore file', (xml: string) => mscxToMusicXml(musicXmlToMscx(xml))],
])('carries a bar left out of the count and a new number through %s', (_, again) => {
  const lines = ['{verse} C D Uncounted E No12 F G']
  expect(barsBack(lines, again)).toEqual([true, true, false, 12, true])
})

const clefsBack = (clef: Clef, again: (xml: string) => string = (xml) => xml) => {
  const xml = musicXmlOf(
    {
      ...music(''),
      staves: [{ clef, notes: `C5/4 | clef:treble@5 D5/4 | clef:${clef}@9 E5/4 |` }],
      lines: ['{verse} C D E'],
    },
    { title: 'Clefs', headings: [], staffNames: [], piano: 'Piano' },
  )
  const { staves, bars } = readMusicXml(again(xml))
  return [staves[0]?.clef, ...bars.map(({ clefs }) => clefs?.[0])]
}

it.each<[string, Clef, ((xml: string) => string)?]>([
  ['MusicXML', 'percussion'],
  ['MusicXML', 'invisible'],
  ['MusicXML', 'alto-8vb'],
  ['a MuseScore file', 'percussion', (xml) => mscxToMusicXml(musicXmlToMscx(xml))],
  ['a MuseScore file', 'invisible', (xml) => mscxToMusicXml(musicXmlToMscx(xml))],
  ['a MuseScore file', 'tenor-8vb', (xml) => mscxToMusicXml(musicXmlToMscx(xml))],
])('through %s, a staff keeps the %s clef', (_, clef, again) => {
  expect(clefsBack(clef, again)).toEqual([clef, undefined, 'treble', clef])
})

it.each(['staccato', 'tenuto', 'fermata', 'accent'])(
  'keeps a %s written on the second of two tied notes, and writes it where it stands',
  (sign) => {
    const written = sign === 'fermata' ? '<fermata/>' : `<articulations><${sign}/></articulations>`
    const note = (tie: string, marks: string) =>
      `<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><tie type="${tie}"/><type>whole</type><notations><tied type="${tie}"/>${marks}</notations></note>`
    const read = readMusicXml(
      `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${note('start', '')}</measure><measure number="2">${note('stop', written)}</measure></part></score-partwise>`,
    )
    expect(read.notes.map((each) => each.marks?.articulations)).toEqual([[sign]])
    const [, second = ''] = musicXmlOf(writeDraft(draftOfScore(read).draft), {
      title: 'Signs',
      headings: [],
      staffNames: [],
      piano: 'Piano',
    }).split('</measure>')
    expect(second.includes(`<${sign}`)).toBe(sign !== 'accent')
  },
)

it('keeps a dynamic under a tied note, and says when one after the last note has none to stand at', () => {
  const note = (tie: string) =>
    `<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><tie type="${tie}"/><type>whole</type></note>`
  const dynamic = (level: string) =>
    `<direction placement="below"><direction-type><dynamics><${level}/></dynamics></direction-type></direction>`
  const read = readMusicXml(
    `<score-partwise version="4.0"><part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list><part id="P1"><measure number="1"><attributes><divisions>1</divisions><time><beats>4</beats><beat-type>4</beat-type></time></attributes>${note('start')}</measure><measure number="2">${dynamic('p')}${note('stop')}${dynamic('f')}</measure></part></score-partwise>`,
  )
  expect(read.rests).toMatchObject([
    { startTick: 4 * TICKS_PER_BEAT, durationTicks: 4 * TICKS_PER_BEAT, marks: { dynamic: 'p' } },
  ])
  expect(read.leftOut).toEqual({ marks: 1 })
})
