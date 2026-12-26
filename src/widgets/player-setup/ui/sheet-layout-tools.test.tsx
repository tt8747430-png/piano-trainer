import { expect, it, vi } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, selectScoreView, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { OwnLayoutContext } from '../model/layout-context'
import { SheetLayoutTools } from './SheetLayoutTools'

await allLocalesReady()

it('shows and changes the layout a screen keeps for itself, not the saved one', async () => {
  const store = createSettingsStore()
  const saved = selectScoreView(store.getState()).layout
  const onLayout = vi.fn()
  await render(
    <SettingsStoreProvider store={store}>
      <OwnLayoutContext value={{ layout: 'panorama', onLayout }}>
        <SheetLayoutTools />
      </OwnLayoutContext>
    </SettingsStoreProvider>,
  )
  await expect.element(page.getByRole('radio', { name: 'Panorama' })).toBeChecked()
  await page.getByRole('radio', { name: 'Page' }).click()
  expect(onLayout).toHaveBeenCalledWith('page')
  expect(selectScoreView(store.getState()).layout).toBe(saved)
})
