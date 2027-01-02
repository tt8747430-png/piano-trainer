import { expect, it } from 'vitest'
import { note, TICKS_PER_BEAT } from '@piano/music'
import { inversionsExercise } from './inversions'

it.each(['maj', 'maj7'] as const)('holds the last chord to the end of its bar: %s', (quality) => {
  const { notes, totalTicks } = inversionsExercise({ root: note('C'), quality })
  const last = notes.filter((each) => each.startTick + each.durationTicks === totalTicks)
  expect(last).toHaveLength(quality === 'maj' ? 6 : 8)
  for (const each of last) expect(each.durationTicks).toBe(4 * TICKS_PER_BEAT)
})
