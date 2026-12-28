import { expect, it } from 'vitest'
import type { Head } from './layout'
import { soundingHeads } from './sounding'

const box = { left: 0, right: 0, top: 0, bottom: 0 }
const head = (id: string, tick: number, layer: number): Head => ({
  id,
  staff: 'treble',
  tick,
  index: 0,
  layer,
  ...box,
})
const measure = (startTick: number) => ({ startTick, ticks: 1920, x: 0, width: 0, notes: 1 })

it.each([
  [0, ['held', 'first']],
  [480, ['held', 'second']],
  [1920, ['next']],
])('lights every voice’s own note at %i, and none from the bar before', (at, ids) => {
  const heads = [
    head('held', 0, 1),
    head('first', 0, 0),
    head('second', 480, 0),
    head('next', 1920, 0),
  ]
  expect(soundingHeads({ heads, measures: [measure(0), measure(1920)] }, at)).toEqual(ids)
})
