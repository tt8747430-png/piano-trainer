import { expect, it } from 'vitest'
import { tipPlace } from './tip-place'

const tip = { width: 200, height: 30 }
const view = { width: 1280, height: 800 }

it.each([
  [
    'over the middle of a button',
    { left: 600, top: 400, width: 40, height: 40 },
    { x: 605, y: 435 },
    [520, 362],
  ],
  [
    'under a button at the top',
    { left: 600, top: 10, width: 40, height: 40 },
    { x: 605, y: 20 },
    [520, 58],
  ],
  [
    'at the pointer on an edge as tall as the window',
    { left: 350, top: 0, width: 8, height: 800 },
    { x: 354, y: 500 },
    [254, 462],
  ],
  [
    'at the pointer on an edge as wide as the page',
    { left: 100, top: 600, width: 1000, height: 8 },
    { x: 900, y: 604 },
    [800, 562],
  ],
  [
    'inside the window on a tall edge reached by keyboard',
    { left: 350, top: 0, width: 8, height: 800 },
    null,
    [254, 362],
  ],
] as const)('a hint stands %s', (_, control, pointer, [left, top]) => {
  expect(tipPlace({ control, tip, view, pointer })).toEqual({ left, top })
})
