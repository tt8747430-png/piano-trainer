import { describe, expect, it } from 'vitest'
import { aheadOf } from './page-turn'

const view = { top: 0, bottom: 600 }
const line = (top: number) => ({ top, bottom: top + 100 })
const far = { up: 1000, down: 1000 }

describe('what the page does as a line begins', () => {
  it.each([
    ['the next line is in sight', line(200), line(320), far, { by: 0, strip: null }],
    ['the last line in sight', line(480), line(620), far, { by: 468, strip: null }],
    ['a next line cut off at the foot', line(300), line(560), far, { by: 288, strip: null }],
    ['a repeat back to a line close above', line(300), line(-90), far, { by: -102, strip: null }],
    [
      'a repeat back to a line far above',
      line(480),
      line(-400),
      far,
      { by: 468, strip: { at: 'foot', scale: 0.6 } },
    ],
    ['one line fills the screen', { top: 12, bottom: 560 }, line(620), far, { by: 0, strip: null }],
    [
      'one line fills the screen and the next is the last',
      { top: 12, bottom: 560 },
      line(620),
      { up: 0, down: 540 },
      { by: 0, strip: null },
    ],
    [
      'a next line taller than the screen',
      { top: 12, bottom: 590 },
      { top: 620, bottom: 1300 },
      far,
      { by: 0, strip: null },
    ],
    [
      'the rest of the piece fits',
      line(480),
      line(620),
      { up: 0, down: 140 },
      { by: 140, strip: null },
    ],
    [
      'a repeat back from the top line',
      line(12),
      line(-600),
      far,
      { by: 0, strip: { at: 'foot', scale: 0.6 } },
    ],
    [
      'two lines too tall for the screen, as with a tall piano',
      { top: 200, bottom: 520 },
      { top: 540, bottom: 860 },
      far,
      { by: 188, strip: { at: 'foot', scale: 0.6 } },
    ],
    [
      'a repeat back from the last line, which can go no higher',
      line(480),
      line(-400),
      { up: 1000, down: 0 },
      { by: 0, strip: { at: 'head', scale: 0.6 } },
    ],
    ['the played line is out of sight', line(900), line(1020), far, { by: 0, strip: null }],
  ])('%s', (_, here, next, room, expected) => {
    expect(aheadOf({ here, next, view, room })).toEqual(expected)
  })
})
