import { describe, expect, it } from 'vitest'
import { midi, printedNote, TICKS_PER_BEAT, type CurveSpan, type NoteMarks } from '@piano/music'
import { notate, type TimedNote } from '@piano/music/notation'
import { drawScore } from './draw'
import { strokeSlurs } from './svg-editorial'

const SPACE = 180

const systemsOf = (slurs: readonly string[]) =>
  slurs.map((slur) => {
    const host = document.createElement('div')
    host.innerHTML = `<svg><g class="staff"><path d="M0 0 L9000 0"/><path d="M0 ${SPACE} L9000 ${SPACE}"/></g>${slur}</svg>`
    const svg = host.querySelector('svg')
    if (!svg) throw new Error('The score is drawn')
    return svg
  })

const slur = (name: string, d: string) => `<g ${name}><path d="${d}"/></g>`
const WHOLE = 'id="k-1" class="slur editorial"'
const REST = 'class="slur id-k-1 spanning editorial"'
const LEVEL = 'M0,900 C600,300 1200,300 1800,900 C1200,360 600,360 0,900'
const RISING = 'M0,1800 C600,1200 1200,600 1800,0 C1200,600 600,1200 0,1800'
const SHORT = 'M0,900 C100,700 300,700 400,900 C300,740 100,740 0,900'

const strokesOf = (svg: Element) =>
  [...svg.querySelectorAll('.slur-stroke')].map((stroke) =>
    (stroke.getAttribute('d')?.match(/-?\d+(?:\.\d+)?/g) ?? []).map((each) => Math.round(+each)),
  )

describe('the stroke through an editorial slur', () => {
  it.each<[string, readonly string[], readonly (readonly number[])[][]]>([
    ['upright on a level slur', [slur(WHOLE, LEVEL)], [[[900, 563, 900, 383]]]],
    ['at a right angle to a rising slur', [slur(WHOLE, RISING)], [[[964, 964, 836, 836]]]],
    [
      'on the longer part, later',
      [slur(WHOLE, SHORT) + slur(REST, LEVEL)],
      [[[900, 563, 900, 383]]],
    ],
    [
      'on the longer part, a page before',
      [slur(WHOLE, LEVEL), slur(REST, SHORT)],
      [[[900, 563, 900, 383]], []],
    ],
    ['on no other slur', [slur('class="slur"', LEVEL)], [[]]],
  ])('stands %s', (_, slurs, strokes) => {
    const systems = systemsOf(slurs)
    strokeSlurs(systems)
    expect(systems.map(strokesOf)).toEqual(strokes)
  })
})

async function drawn(marks: NoteMarks | undefined, slurred: Partial<CurveSpan> | undefined) {
  const note = (beat: number): TimedNote => ({
    midi: midi(73),
    spelled: { letter: 'C', accidental: 1 },
    hand: 'rh',
    startTick: beat * TICKS_PER_BEAT,
    durationTicks: 2 * TICKS_PER_BEAT,
    ...(beat === 0 ? { courtesy: 'square' as const, ...(marks ? { marks } : {}) } : {}),
  })
  const host = document.createElement('div')
  document.body.append(host)
  await drawScore(
    notate({
      key: { tonic: { letter: 'C', accidental: 0 }, minor: false },
      meter: '4/4',
      bars: [{ startTick: 0, beats: 4 }],
      chords: [],
      notes: [note(0), note(2)],
      ...(slurred
        ? { spans: [{ kind: 'slur', from: 0, to: 2 * TICKS_PER_BEAT, hand: 'rh', ...slurred }] }
        : {}),
    }),
    host,
    { staves: ['treble'], scale: 1, fill: 600, fingers: false, names: false, spell: printedNote },
    new AbortController().signal,
  )
  host.remove()
  return host
}

const glyphsIn = (host: Element, part: string) =>
  [...host.querySelectorAll(`${part} use`)].map((use) =>
    (use.getAttribute('xlink:href') ?? use.getAttribute('href') ?? '').slice(1, 5),
  )

it('engraves an accidental and a notehead in square brackets', async () => {
  const host = await drawn({ head: 'square-bracketed' }, undefined)
  expect(glyphsIn(host, '.accid')).toEqual(['E26C', 'E262', 'E26D'])
  expect(glyphsIn(host, '.notehead')).toEqual(['E0A3', 'E0A3'])
  expect(host.querySelectorAll('.head-bracket')).toHaveLength(2)
})

it.each<[string, Partial<CurveSpan>]>([
  ['as it is', {}],
  ['flipped', { side: 'below' }],
  ['moved and reshaped', { offset: { slur: { x: 4, y: 6 }, arch: { x: 20, y: 5 } } }],
])('engraves one stroke through an editorial slur, %s', async (_, look) => {
  const host = await drawn(undefined, { editorial: true, ...look })
  expect(host.querySelectorAll('.slur.editorial > .slur-stroke')).toHaveLength(1)
})
