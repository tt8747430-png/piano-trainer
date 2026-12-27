import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createLibraryStore, LibraryStoreProvider } from '@/entities/library'
import type { ChartPiece } from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SongTable } from './SongTable'

await allLocalesReady()

const SONG: ChartPiece = {
  id: 'moon',
  kind: 'song',
  title: 'Au clair de la lune',
  titleEn: 'By the Light of the Moon',
  credits: [{ role: 'music', names: 'A. Composer' }],
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C G F C'],
}

it('names the composer, not the original title, under Composer and key', async () => {
  await page.viewport(1440, 900)
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ProgressStoreProvider store={createProgressStore()}>
        <LibraryStoreProvider store={createLibraryStore()}>
          <SongTable
            label="Songs"
            entries={[SONG]}
            actionsOf={() => []}
            sorting={null}
            select={{ chosen: () => false, toggle: () => {} }}
          />
        </LibraryStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  await expect.element(page.getByText('By the Light of the Moon')).toBeVisible()
  await expect.element(page.getByRole('cell', { name: 'A. Composer · C major' })).toBeVisible()
})

it('sorts by a heading, and turns the order round on the heading already sorting', async () => {
  await page.viewport(1440, 900)
  const onSort = vi.fn()
  const onDirection = vi.fn()
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ProgressStoreProvider store={createProgressStore()}>
        <LibraryStoreProvider store={createLibraryStore()}>
          <SongTable
            label="Songs"
            entries={[SONG]}
            actionsOf={() => []}
            select={{ chosen: () => false, toggle: () => {} }}
            sorting={{ sort: 'title', direction: 'ascending', onSort, onDirection, menu: null }}
          />
        </LibraryStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  const title = page.getByRole('columnheader', { name: 'Title' })
  await expect.element(title).toHaveAttribute('aria-sort', 'ascending')
  await title.getByRole('button').click()
  expect(onDirection).toHaveBeenCalledWith('descending')
  await page.getByRole('button', { name: 'Last played' }).click()
  await page.getByRole('button', { name: 'Composer and key' }).click()
  expect(onSort.mock.calls).toEqual([['played'], ['composer']])
})

it('chooses a song wherever its row is clicked', async () => {
  await page.viewport(1440, 900)
  const toggle = vi.fn()
  await render(
    <SettingsStoreProvider store={createSettingsStore()}>
      <ProgressStoreProvider store={createProgressStore()}>
        <LibraryStoreProvider store={createLibraryStore()}>
          <SongTable
            label="Songs"
            entries={[SONG]}
            actionsOf={() => []}
            sorting={null}
            select={{ chosen: () => false, toggle }}
          />
        </LibraryStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  const row = page.getByRole('row').nth(1)
  const { width, height } = row.element().getBoundingClientRect()
  await row.click({ position: { x: width * 0.7, y: height / 2 } })
  expect(toggle).toHaveBeenCalledExactlyOnceWith('moon')
})
