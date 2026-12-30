import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, selectScoreView, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SheetLayoutTools } from './SheetLayoutTools'

await allLocalesReady()

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

const show = async (width: number, height: number) => {
  await page.viewport(width, height)
  const store = createSettingsStore()
  await render(
    <SettingsStoreProvider store={store}>
      <SheetLayoutTools />
    </SettingsStoreProvider>,
  )
  return () => selectScoreView(store.getState())
}

it('lets a phone show the printed page, and keeps the choice apart from the laptop’s', async () => {
  const view = await show(402, 874)
  const { layout } = view()
  await expect.element(page.getByRole('radio', { name: 'Lines' })).toBeChecked()
  await page.getByRole('radio', { name: 'Page' }).click()
  await expect.element(page.getByRole('radio', { name: 'Page' })).toBeChecked()
  expect(view()).toMatchObject({ phoneLayout: 'page', layout })
})

it('offers a laptop the page and the panorama', async () => {
  const view = await show(1710, 1000)
  const { phoneLayout } = view()
  await expect.element(page.getByRole('radio', { name: 'Page' })).toBeChecked()
  await expect.element(page.getByRole('radio', { name: 'Lines' })).not.toBeInTheDocument()
  await page.getByRole('radio', { name: 'Panorama' }).click()
  expect(view()).toMatchObject({ layout: 'panorama', phoneLayout })
})

it('writes on an upright tablet in Lines, as beside the notes a page is too small for a finger', async () => {
  await show(820, 1180)
  await expect.element(page.getByRole('radio', { name: 'Lines' })).toBeChecked()
})
