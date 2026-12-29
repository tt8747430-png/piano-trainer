import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import '@/styles/index.css'
import { SongTable } from './SongTable'

await allLocalesReady()

it('keeps the sort menu within reach, over the row menus', async () => {
  const opened = vi.fn()
  await render(
    <ProgressStoreProvider store={createProgressStore()}>
      <SongTable
        label="Songs"
        entries={[]}
        actionsOf={() => []}
        sorting={{
          sort: 'title',
          direction: 'ascending',
          onSort: () => undefined,
          onDirection: () => undefined,
          menu: (
            <button type="button" onClick={opened}>
              Sort by
            </button>
          ),
        }}
      />
    </ProgressStoreProvider>,
  )
  await page.getByRole('button', { name: 'Sort by' }).click({ timeout: 2000 })
  expect(opened).toHaveBeenCalledOnce()
})
