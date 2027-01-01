import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { useRecordExercised } from './use-record-exercised'

type Moment = Parameters<typeof useRecordExercised>[0]

it.each([
  [
    'paused on the way',
    [
      [true, 0],
      [true, 3],
      [false, 3],
    ],
    false,
  ],
  ['moved to the end at rest', [[false, 7]], false],
  [
    'played to the end',
    [
      [true, 0],
      [true, 7],
      [true, 0],
    ],
    true,
  ],
] as const)('an exercise %s', async (_, moments, counts) => {
  const progress = createProgressStore()
  const at = ([playing, beatGroup]: readonly [boolean, number]) => ({
    exerciseId: 'scale',
    playing,
    beatGroup,
    beatGroups: 8,
  })
  const [first, ...later] = moments
  const { rerender } = await renderHook(
    (moment: Moment = at(first)) => useRecordExercised(moment),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <ProgressStoreProvider store={progress}>{children}</ProgressStoreProvider>
      ),
    },
  )
  for (const moment of later) await rerender(at(moment))
  expect('scale' in progress.getState().exercised).toBe(counts)
})
