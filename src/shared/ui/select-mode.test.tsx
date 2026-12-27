import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ShortcutsProvider } from '@/shared/lib/shortcuts'
import { useSelectMode } from './use-select-mode'

await allLocalesReady()

function Songs() {
  const [on, setOn] = useState(false)
  useSelectMode(on, () => setOn(false))
  return (
    <main>
      <h1 tabIndex={-1}>{on ? '0 selected' : 'Songs'}</h1>
      {on ? (
        <button key="archive" onClick={() => setOn(false)}>
          Archive
        </button>
      ) : (
        <button key="select" onClick={() => setOn(true)}>
          Select
        </button>
      )}
    </main>
  )
}

it('keeps the focus on the page as selecting starts and ends', async () => {
  await render(
    <ShortcutsProvider>
      <Songs />
    </ShortcutsProvider>,
  )
  await page.getByRole('button', { name: 'Select' }).click()
  await expect.element(page.getByRole('heading', { name: '0 selected' })).toHaveFocus()
  await page.getByRole('button', { name: 'Archive' }).click()
  await expect.element(page.getByRole('heading', { name: 'Songs' })).toHaveFocus()
})

it('leaves selecting with Escape', async () => {
  await render(
    <ShortcutsProvider>
      <Songs />
    </ShortcutsProvider>,
  )
  await page.getByRole('button', { name: 'Select' }).click()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('button', { name: 'Select' })).toBeVisible()
})
