import { describe, expect, it } from 'vitest'
import { aheadOf } from './page-turn'

const view = { top: 0, bottom: 600 }
const line = (top: number) => ({ top, bottom: top + 100 })
const far = { up: 1000, down: 1000 }

describe('what the page does as a line begins', () => {
  it.each([
    ['the next line is in sight', line(200), line(320), far, { kind: 'stay' }],
    ['the last line in sight', line(480), line(620), far, { kind: 'preview', by: 608 }],
    ['a repeat back to a line above', line(480), line(-400), far, { kind: 'preview', by: -412 }],
    ['one line fills the screen', line(60), line(620), far, { kind: 'stay' }],
    [
      'the rest of the piece fits',
      line(480),
      line(620),
      { up: 0, down: 140 },
      { kind: 'scroll', by: 140 },
    ],
    ['the played line is out of sight', line(900), line(1020), far, { kind: 'stay' }],
  ])('%s', (_, here, next, room, expected) => {
    expect(aheadOf({ here, next, view, room })).toEqual(expected)
  })
})
