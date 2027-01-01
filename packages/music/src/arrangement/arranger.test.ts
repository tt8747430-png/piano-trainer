import { describe, expect, it } from 'vitest'
import { arrangerCues, clocksPerBeat, SECTION } from './arranger'
import { sheetNamed } from './testing'

const { main, fill, intro, ending } = SECTION
const BREAK = SECTION.break

const cuesOf = (text: string) => arrangerCues(sheetNamed(text))

describe('the section buttons a sheet presses on an arranger keyboard', () => {
  it.each([
    ['nothing where nothing is marked', 'C 4/4; verse: C | F', [], [[], []]],
    [
      'the intro and the main before the first bar',
      'C 4/4; verse i2 mA: C',
      [main.A, intro[2]],
      [[]],
    ],
    [
      'the next main in the last bar before it',
      'C 4/4; verse mA: C | F; chorus mB: G',
      [main.A],
      [[], [main.B], [main.A]],
    ],
    ['nothing where the main stays', 'C 4/4; verse mA: C; chorus mA: G', [main.A], [[], []]],
    ['a main for each repeat', 'C 4/4; verse x2 mAB: C', [main.A], [[main.B], [main.A]]],
    [
      'a fill into the next main',
      'C 4/4; verse mA fill: C; chorus mB: G',
      [main.A],
      [[fill.B], [main.A]],
    ],
    [
      'a fill that stays in its main',
      'C 4/4; verse mA fill: C; chorus: G',
      [main.A],
      [[fill.A], []],
    ],
    [
      'a break before the next main',
      'C 4/4; verse mA break: C; chorus mB: G',
      [main.A],
      [[main.B, BREAK], [main.A]],
    ],
    [
      'a break where the main stays',
      'C 4/4; verse mA break: C; chorus mA: G',
      [main.A],
      [[BREAK], []],
    ],
    ['the ending in the last bar', 'C 4/4; verse mA: C; chorus e3: G', [main.A], [[], [ending[3]]]],
  ])('%s', (_, text, start, bars) => {
    expect(cuesOf(text)).toMatchObject({ start, bars })
  })
})

it('knows the main that plays as each bar begins', () => {
  expect(cuesOf('C 4/4; verse mA: C | F; chorus: G; bridge mB: C').mains).toEqual([
    'A',
    'A',
    'A',
    'B',
  ])
})

it('stays in a looped section: no fill or ending out of it, and its first main comes back', () => {
  const looped = (text: string) => arrangerCues(sheetNamed(text), 0).bars
  expect(looped('C 4/4; verse mA fill: C; chorus mB: G')[0]).toEqual([])
  expect(looped('C 4/4; verse x2 mAB: C; chorus mC: G').slice(0, 2)).toEqual([[main.B], [main.A]])
  expect(looped('C 4/4; verse mA e2: C | G')).toEqual([[], []])
})

it.each(['4/4', '3/4', '6/8', '12/8'] as const)('gives a beat of %s its clocks', (meter) => {
  expect(clocksPerBeat(meter)).toBe(meter.endsWith('/8') ? 36 : 24)
})
