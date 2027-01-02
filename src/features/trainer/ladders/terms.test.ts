import { expect, it } from 'vitest'
import { termMeaning } from './terms'

it.each([
  ['Crescendo', 'Gradually louder, written cresc. or as an opening hairpin <.', 'Gradually louder'],
  ['Accelerando', 'Gradually faster. Shortened to accel.', 'Gradually faster'],
  [
    'Trill',
    'A fast alternation of a note with the one above, marked tr.',
    'A fast alternation of a note with the one above, marked tr',
  ],
  [
    'Dal segno',
    'Go back to the sign 𝄋 and play on from there.',
    'Go back to the sign 𝄋 and play on from there',
  ],
  [
    'Tie',
    'A curve joining two notes of the same pitch: play once and hold for both.',
    'A curve joining two notes of the same pitch: play once and hold for both',
  ],
  [
    'Repeat sign',
    'Two dots beside a double bar line: play the passage between the signs again, or from the start if there is only one.',
    'Two dots beside a double bar line',
  ],
  [
    'Знак репризы',
    'Реприза, или знак повторения, — две точки у двойной тактовой черты: повторите отрывок между знаками.',
    'Две точки у двойной тактовой черты',
  ],
])('asks for %s without its own name in the question', (name, text, asked) => {
  expect(termMeaning([name], text)).toBe(asked)
})
