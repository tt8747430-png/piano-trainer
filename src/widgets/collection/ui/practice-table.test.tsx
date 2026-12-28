import { afterEach, expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PracticeTable } from './PracticeTable'

await allLocalesReady()

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

it('sorts by a heading, and goes back to the folders on the heading already sorting', async () => {
  await page.viewport(1280, 800)
  const onSort = vi.fn()
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <PracticeTable
        kind="exercises"
        sections={[]}
        levels
        columns={{ name: 'Exercise', second: 'Focus', shares: [2, 2, 1] }}
        sorting={{ sort: 'name', onSort }}
      />
    </SettingsStoreProvider>,
  )
  const name = page.getByRole('columnheader', { name: 'Exercise' })
  await expect.element(name).toHaveAttribute('aria-sort', 'ascending')
  await name.getByRole('button').click()
  await page.getByRole('button', { name: 'Level' }).click()
  expect(onSort.mock.calls).toEqual([['group'], ['level']])
  await expect.element(page.getByRole('button', { name: 'Focus' })).not.toBeInTheDocument()
})
