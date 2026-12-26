import { expect, it } from 'vitest'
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
            sort={null}
            select={{ chosen: () => false, toggle: () => {} }}
          />
        </LibraryStoreProvider>
      </ProgressStoreProvider>
    </SettingsStoreProvider>,
  )
  await expect.element(page.getByText('By the Light of the Moon')).toBeVisible()
  await expect.element(page.getByRole('cell', { name: 'A. Composer · C major' })).toBeVisible()
})
