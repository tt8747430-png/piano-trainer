import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { ComponentProps } from 'react'
import { RunSummary } from './RunSummary'

type RunBest = NonNullable<ComponentProps<typeof RunSummary>['record']>

const report = (accuracy: number, record: RunBest) => (
  <RunSummary
    title="Jam in C major"
    accuracy={accuracy}
    figures={[{ figure: `${String(accuracy)}%`, label: 'Accuracy' }]}
    record={record}
    actions={null}
  />
)

it('takes the focus when the results replace the run', async () => {
  await render(report(90, { best: null, attempt: 1 }))
  await expect.element(page.getByRole('heading', { name: 'Jam in C major' })).toHaveFocus()
})

it.each<[number, RunBest, string]>([
  [80, { best: null, attempt: 1 }, 'New personal best · Attempt 1'],
  [90, { best: 80, attempt: 2 }, 'New personal best · Attempt 2'],
  [80, { best: 80, attempt: 3 }, 'Personal best 80% · Attempt 3'],
  [70, { best: 80, attempt: 4 }, 'Personal best 80% · Attempt 4'],
  [100, { best: 80, attempt: 5, part: true }, 'Personal best 80% · Attempt 5'],
  [100, { best: 0, attempt: 1, part: true }, 'Attempt 1'],
  [0, { best: null, attempt: 1 }, 'Attempt 1'],
  [0, { best: 0, attempt: 2 }, 'Attempt 2'],
  [80, { best: 80 }, 'Your personal best'],
  [70, { best: 80 }, 'Personal best 80%'],
])('at %i%% against %o says "%s"', async (accuracy, record, said) => {
  const screen = await render(report(accuracy, record))
  await expect.element(screen.getByText(said, { exact: true })).toBeVisible()
})

it('says nothing of a best before anything was right', async () => {
  const screen = await render(report(0, { best: 0 }))
  expect(screen.getByText(/personal best/i).query()).toBeNull()
})
