import { C_MAJOR } from '@piano/music'
import { expect, it } from 'vitest'
import { intervalRun } from './interval-rows'

it('knows when each interval of a run through all of them begins', () => {
  const run = intervalRun(C_MAJOR.tonic, 'up', 'slow', ['P5', 'M3', 'P8'])
  expect(run.names).toEqual(['P5', 'M3', 'P8'])
  expect(run.onsets).toEqual([0, 3, 6])
  for (const onset of run.onsets) expect(run.sounds.map(({ at }) => at)).toContain(onset)
})
