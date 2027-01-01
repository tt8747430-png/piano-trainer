import '@/styles/index.css'
import { afterEach, expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { allLocalesReady } from '@/shared/i18n'
import { Button, Sheet } from '@piano/ui'
import { useSidebar } from './use-sidebar'

await allLocalesReady()

const { innerWidth, innerHeight } = window
afterEach(() => page.viewport(innerWidth, innerHeight))

function Shown() {
  const { folded, onFold } = useSidebar()
  return (
    <>
      <button onClick={() => onFold(!folded)}>{folded ? 'Folded' : 'Open'}</button>
      <Sheet laptop="side" title="Notes" button={<Button>Settings</Button>}>
        <p>Treble</p>
      </Sheet>
    </>
  )
}

const opened = async (width: number, sidebar: 'open' | 'collapsed' = 'open') => {
  await page.viewport(width, 800)
  const store = createSettingsStore()
  store.setState({ sidebar })
  await render(
    <SettingsStoreProvider store={store}>
      <Shown />
    </SettingsStoreProvider>,
  )
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect.element(page.getByText('Treble')).toBeVisible()
  return store
}

it('folds beside a panel on a narrow laptop, opens when asked, and comes back as it was chosen', async () => {
  const store = await opened(1100)
  await page.getByRole('button', { name: 'Folded' }).click()
  await expect.element(page.getByRole('button', { name: 'Open', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Open', exact: true }).click()
  await expect.element(page.getByRole('button', { name: 'Folded' })).toBeVisible()
  expect(store.getState().sidebar).toBe('open')
  await page.getByRole('button', { name: 'Close' }).click()
  await expect.element(page.getByRole('button', { name: 'Open', exact: true })).toBeVisible()
})

it('stays folded after the panel when it was folded before, though it was opened beside it', async () => {
  const store = await opened(1100, 'collapsed')
  await page.getByRole('button', { name: 'Folded' }).click()
  await expect.element(page.getByRole('button', { name: 'Open', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Close' }).click()
  await expect.element(page.getByRole('button', { name: 'Folded' })).toBeVisible()
  expect(store.getState().sidebar).toBe('collapsed')
})

it('stays open beside a panel where there is room for both', async () => {
  await opened(1400)
  await expect.element(page.getByRole('button', { name: 'Open', exact: true })).toBeVisible()
})
