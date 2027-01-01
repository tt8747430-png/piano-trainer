import { expect, it } from 'vitest'
import { readMusicXml } from './read'

const whole =
  '<note><pitch><step>C</step><octave>5</octave></pitch><duration>4</duration><voice>1</voice><type>whole</type></note>'
const read = (direction: string) =>
  readMusicXml(`<score-partwise version="4.0">
<part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
<part id="P1"><measure number="1"><attributes><divisions>1</divisions></attributes>${direction}${whole}</measure></part></score-partwise>`)
const said = (words: string, sound = '') =>
  `<direction><direction-type><words>${words}</words></direction-type>${sound}</direction>`

it.each([
  ['Da Capo', '', { jump: 'dc' }],
  ['Da Capo al Fine', '', { jump: 'dc-fine' }],
  ['DC al Coda', '', { jump: 'dc-coda' }],
  ['Dal Segno', '', { jump: 'ds' }],
  ['dal segno al fine', '', { jump: 'ds-fine' }],
  ['Dal Segno al Coda', '', { jump: 'ds-coda' }],
  ['D.C. al Fine senza rep.', '<sound dacapo="yes"/>', { jump: 'dc-fine' }],
  ['С начала', '<sound dacapo="yes"/>', { jump: 'dc' }],
  ['Sign', '<sound dalsegno="segno"/>', { jump: 'ds' }],
  ['Fin', '<sound fine="yes"/>', { fine: true }],
  ['al Coda', '<sound tocoda="coda"/>', { toCoda: true }],
])('reads “%s” as a jump', (words, sound, expected) => {
  const score = read(said(words, sound))

  expect(score.bars[0]).toMatchObject(expected)
  expect(score.notes[0]?.marks?.text).toBeUndefined()
})

it('reads a coda sign that sends the player away as To Coda', () => {
  const sign =
    '<direction><direction-type><coda/></direction-type><sound tocoda="coda"/></direction>'

  expect(read(sign).bars[0]).toMatchObject({ toCoda: true })
  expect(read(sign).bars[0]?.coda).toBeUndefined()
})

it.each([
  ['80', undefined],
  ['c. 80', 'approx'],
  ['ca. 80', 'approx'],
  ['circa 80-88', 'approx'],
])('reads a metronome mark of %s', (perMinute, look) => {
  const score = read(
    `<direction><direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>${perMinute}</per-minute></metronome></direction-type></direction>`,
  )

  expect([score.tempo, score.tempoLook]).toEqual([80, look])
})

const typed = (...words: readonly string[]) =>
  words.map((each) => `<direction-type><words>${each}</words></direction-type>`).join('')
const level = (mark: string, before = '', after = '') =>
  `<direction>${before}<direction-type><dynamics><${mark}/></dynamics></direction-type>${after}</direction>`
const ITALIC = 'character.italic'

it.each([
  ['two texts', said('1. solo') + said('2. tacet'), { text: '1. solo 2. tacet' }, {}],
  ['a text written twice', said('1. solo') + said('1. solo'), { text: '1. solo' }, {}],
  [
    'two expressions',
    said('dolce') + said('legato'),
    {
      expression: 'legato',
      text: 'dolce',
      textRuns: [{ style: ITALIC }],
      textBelow: true,
    },
    {},
  ],
  [
    'a rit. and an expression',
    said('rit.') + said('dolce'),
    { expression: 'rit', text: 'dolce', textRuns: [{ style: ITALIC }], textBelow: true },
    {},
  ],
  [
    'a text and two expressions',
    said('1. solo') + said('dolce') + said('legato'),
    {
      expression: 'legato',
      text: '1. solo dolce',
      textRuns: [{ style: ITALIC, from: 8, to: 13 }],
    },
    {},
  ],
  ['two dynamics', level('p') + level('f'), { dynamic: 'f' }, { marks: 1 }],
  ['one dynamic twice', level('p') + level('p'), { dynamic: 'p' }, {}],
  [
    'two words beside a dynamic',
    level('p', typed('sempre', 'molto')),
    { dynamic: 'p', dynamicWords: 'sempre molto', dynamicWordsFirst: true },
    {},
  ],
  [
    'words on both sides of a dynamic',
    level('f', typed('più'), typed('possibile')),
    {
      dynamic: 'f',
      dynamicWords: 'più',
      dynamicWordsFirst: true,
      text: 'possibile',
      textRuns: [{ style: ITALIC }],
      textBelow: true,
    },
    {},
  ],
])('keeps %s on one note', (_, directions, marks, leftOut) => {
  const score = read(directions)

  expect(score.notes[0]?.marks).toEqual(marks)
  expect(score.leftOut).toEqual(leftOut)
})

it.each([
  ['Allegro ma non troppo', typed('Allegro', 'ma non troppo'), ''],
  ['Allegro vivace', typed('Allegro', 'vivace'), ''],
  [
    'Andante',
    `${typed('Andante (')}<direction-type><metronome><beat-unit>quarter</beat-unit><per-minute>72</per-minute></metronome></direction-type>${typed(')')}`,
    'bracketed',
  ],
])('reads “%s” written in pieces as one tempo', (text, types, look) => {
  const score = read(`<direction>${types}<sound tempo="72"/></direction>`)

  expect(score.tempoText).toBe(text)
  expect(score.tempoLook).toBe(look || 'words')
})

const FORTE = '<notations><dynamics><f/></dynamics></notations>'
const timed = (inside: string, more = '') =>
  `<note>${inside}<duration>2</duration><voice>1</voice><type>half</type>${more}</note>`
const C5 = '<pitch><step>C</step><octave>5</octave></pitch>'

it.each([
  ['a rest', timed('<rest/>', FORTE) + timed(C5), 0],
  [
    'the second of two tied notes',
    timed(`${C5}<tie type="start"/>`) + timed(`${C5}<tie type="stop"/>`, FORTE),
    20_160,
  ],
])('keeps a dynamic written in %s where it stands', (_, notes, at) => {
  const score = read(notes)

  expect(score.rests.map(({ startTick, marks }) => [startTick, marks])).toEqual([
    [at, { dynamic: 'f' }],
  ])
})

it('gives a dynamic written in a grace note to the note it leads to', () => {
  const grace = `<note><grace/>${C5}<voice>1</voice><type>eighth</type>${FORTE}</note>`

  expect(read(grace).notes[0]?.marks?.dynamic).toBe('f')
})

it.each([
  ['a text', '1.', ' ', 'solo', (score: ReturnType<typeof read>) => score.notes[0]?.marks?.text],
  ['a tempo', 'Allegro', ' ', 'vivace', (score: ReturnType<typeof read>) => score.tempoText],
])('keeps a space that stands alone between the words of %s', (kind, first, space, last, said) => {
  const pieces = [first, space, last].map((each) => `<words>${each}</words>`).join('')
  const sound = kind === 'a tempo' ? '<sound tempo="120"/>' : ''

  expect(
    said(read(`<direction><direction-type>${pieces}</direction-type>${sound}</direction>`)),
  ).toBe(`${first} ${last}`)
})

it.each([
  ['11', '', {}],
  ['11', 'font-weight="bold"', { textStyle: 'paragraph.repeatcount' }],
  ['9', '', {}],
  ['9', 'font-style="italic"', { textStyle: 'paragraph.barnumbers.part' }],
  ['16', 'justify="center"', { textStyle: 'paragraph.flowtitle' }],
  ['16', 'justify="center" enclosure="rectangle"', { textStyle: 'paragraph.tacet' }],
  ['8', 'justify="right"', { textStyle: 'paragraph.stafflabelsgrid' }],
  ['12', 'font-weight="bold"', { textRuns: [{ style: 'character.bold' }] }],
])('reads words of %s points, %s, in the style that looks so', (size, look, style) => {
  const words = `<direction><direction-type><words font-size="${size}" ${look}>1. solo</words></direction-type></direction>`

  expect(read(words).notes[0]?.marks).toEqual({ text: '1. solo', ...style })
})

it.each([
  ['relative-y="-7.5"', { x: 0, y: -1.5 }],
  ['relative-x="3.75" relative-y="10"', { x: 0.75, y: 2 }],
])('keeps a dynamic moved by %s where it was put', (moved, offset) => {
  const dynamic = `<direction><direction-type><dynamics ${moved}><p/></dynamics></direction-type></direction>`

  expect(read(dynamic).notes[0]?.marks?.offset).toEqual({ dynamic: offset })
})

it.each([
  ['dacapo="yes"', { jump: 'dc' }],
  ['dalsegno="segno"', { jump: 'ds' }],
  ['fine="yes"', { fine: true }],
  ['tocoda="coda"', { toCoda: true }],
])('reads a <sound %s> without words as the jump it plays', (sound, expected) => {
  const played = `<sound ${sound}/>`

  expect(read(played).bars[0]).toMatchObject(expected)
  expect(read(`${played}${said('D.C. al Fine')}`).bars[0]?.jump).toBe('dc-fine')
})

const NO_UNIT = '<direction-type><metronome><beat-unit/></metronome></direction-type>'

it.each([
  ['= 72', { tempoText: 'Larghetto', tempoLook: undefined, leftOut: {} }],
  ['= 48', { tempoText: 'Larghetto = 48', tempoLook: 'words', leftOut: { marks: 1 } }],
])('reads a metronome mark whose unit is lost beside “%s”', (speed, expected) => {
  const score = read(
    `<direction>${typed('Larghetto \uECA5')}${NO_UNIT}${typed(speed)}<sound tempo="72"/></direction>`,
  )

  expect(score.tempo).toBe(72)
  expect({
    tempoText: score.tempoText,
    tempoLook: score.tempoLook,
    leftOut: score.leftOut,
  }).toEqual(expected)
})

it('keeps the words beside a metronome mark that gives no speed', () => {
  const score = read(`<direction>${typed('Swing it')}${NO_UNIT}</direction>`)

  expect(score.notes[0]?.marks?.text).toBe('Swing it')
  expect(score.leftOut).toEqual({ marks: 1 })
})
