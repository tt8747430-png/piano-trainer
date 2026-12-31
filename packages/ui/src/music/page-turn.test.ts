import { describe, expect, it } from 'vitest'
import { aheadOf } from './page-turn'

const view = { top: 0, bottom: 600 }
const line = (top: number) => ({ top, bottom: top + 100 })
const far = { up: 1000, down: 1000 }

describe('what the page does as a line begins', () => {
  it.each([
    ['the next line is in sight', line(200), line(320), far, { kind: 'stay' }],
    ['the last line in sight', line(480), line(620), far, { kind: 'scroll', by: 468 }],
    ['a next line cut off at the foot', line(300), line(560), far, { kind: 'scroll', by: 288 }],
    [
      'a repeat back to a line close above',
      line(300),
      line(-90),
      far,
      { kind: 'scroll', by: -102 },
    ],
    [
      'a repeat back to a line far above',
      line(480),
      line(-400),
      far,
      { kind: 'peek', by: -412, at: 'above' },
    ],
    [
      'one line fills the screen',
      { top: 12, bottom: 560 },
      line(620),
      far,
      { kind: 'peek', by: 608, at: 'start' },
    ],
    [
      'one line fills the screen and the next is the last',
      { top: 12, bottom: 560 },
      line(620),
      { up: 0, down: 540 },
      { kind: 'peek', by: 540, at: 'start' },
    ],
    [
      'a next line taller than the screen',
      { top: 12, bottom: 590 },
      { top: 620, bottom: 1300 },
      far,
      { kind: 'stay' },
    ],
    [
      'the rest of the piece fits',
      line(480),
      line(620),
      { up: 0, down: 140 },
      { kind: 'scroll', by: 140 },
    ],
    [
      'a repeat back from the top line',
      line(12),
      line(-600),
      far,
      { kind: 'peek', by: -612, at: 'start' },
    ],
    ['the played line is out of sight', line(900), line(1020), far, { kind: 'stay' }],
  ])('%s', (_, here, next, room, expected) => {
    expect(aheadOf({ here, next, view, room })).toEqual(expected)
  })
})
