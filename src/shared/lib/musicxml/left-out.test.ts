import { expect, it } from 'vitest'
import { readMusicXml } from './read'

const scoreOf = (bar: string) =>
  readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${bar}</measure></part></score-partwise>`)

const grace = (step: string, inside = '', chord = '') =>
  `<note><grace/>${chord}<pitch><step>${step}</step><octave>5</octave></pitch><voice>1</voice><type>eighth</type>${inside}</note>`
const whole =
  '<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note>'
const fingered = '<notations><technical><fingering>2</fingering></technical></notations>'

it.each([
  ['none of a plain grace note', grace('D') + whole, {}, [74]],
  [
    'a grace chord, whose notes follow each other',
    grace('D') + grace('F', '', '<chord/>') + whole,
    { marks: 1 },
    [74, 77],
  ],
  ['a grace note’s fingering', grace('D', fingered) + whole, { marks: 1 }, [74]],
  ['grace notes with no note after them', whole + grace('D') + grace('E'), { marks: 2 }, undefined],
])('counts what it leaves out of grace notes: %s', (_, music, leftOut, graces) => {
  const score = scoreOf(music)

  expect(score.leftOut).toEqual(leftOut)
  expect(score.notes[0]?.marks?.grace?.map(({ midi }) => midi)).toEqual(graces)
})

const figured = (...figures: readonly string[]) =>
  `<figured-bass>${figures.map((figure) => `<figure>${figure}</figure>`).join('')}</figured-bass>`
const figure = (number: string, suffix = '') =>
  `<figure-number>${number}</figure-number>${suffix && `<suffix>${suffix}</suffix>`}`

it.each([
  ['slash', '6+', {}],
  ['back-slash', '6+', {}],
  ['backslash', '6+', {}],
  ['vertical', '6+', {}],
  ['cross', '6+', {}],
  ['plus', '6+', {}],
  ['triangle', '6', { marks: 1 }],
])('reads a figure with a %s after it', (suffix, figures, leftOut) => {
  const score = scoreOf(figured(figure('6', suffix)) + whole)

  expect(score.notes[0]?.marks?.figures).toBe(figures)
  expect(score.leftOut).toEqual(leftOut)
})

it.each([
  ['a figure nobody can read', figured(figure('x')) + whole],
  ['figures after the last note of the bar', whole + figured(figure('6'), figure('4'))],
])('counts %s', (_, music) => {
  expect(scoreOf(music).leftOut).toEqual({ marks: 1 })
})

const directed = (type: string) => `<direction><direction-type>${type}</direction-type></direction>`
const harmony = (root: string) =>
  `<harmony><root><root-step>${root}</root-step></root><kind>major</kind></harmony>`

it.each([
  ['a symbol the app has no sign for', directed('<symbol>guitarVibratoStroke</symbol>') + whole],
  ['a damp sign', directed('<damp/>') + whole],
  ['harp pedals', directed('<harp-pedals/>') + whole],
  ['a string mute', directed('<string-mute type="on"/>') + whole],
  ['a percussion picture', directed('<percussion><stick/></percussion>') + whole],
  [
    'a principal voice, once for its two ends',
    directed('<principal-voice type="start" symbol="Hauptstimme"/>') +
      whole +
      directed('<principal-voice type="stop" symbol="Hauptstimme"/>'),
  ],
  [
    'a swing ratio written in notes',
    directed(
      '<metronome><metronome-note><metronome-type>eighth</metronome-type></metronome-note></metronome>',
    ) + whole,
  ],
  ['a hairpin that never ends', directed('<wedge type="crescendo"/>') + whole],
  [
    'a hairpin that ends where it begins',
    directed('<wedge type="crescendo"/>') + directed('<wedge type="stop"/>') + whole,
  ],
  [
    'a second rehearsal mark in one bar',
    directed('<rehearsal>A</rehearsal>') + directed('<rehearsal>B</rehearsal>') + whole,
  ],
])('counts %s', (_, music) => {
  expect(scoreOf(music).leftOut).toEqual({ marks: 1 })
})

const NO_CHORD =
  '<harmony><root><root-step>C</root-step></root><kind text="N.C.">none</kind></harmony>'

it.each([
  ['a second chord symbol in one place', harmony('C') + harmony('F') + whole, { chords: 1 }],
  ['no chord symbol written twice', harmony('C') + harmony('C') + whole, {}],
  ['no rest from chords written twice', NO_CHORD + NO_CHORD + whole, {}],
  [
    'an unreadable clef',
    '<attributes><clef><sign>jianpu</sign></clef></attributes>' + whole,
    { clefs: 1 },
  ],
])('counts %s as its own kind', (_, music, leftOut) => {
  expect(scoreOf(music).leftOut).toEqual(leftOut)
})
