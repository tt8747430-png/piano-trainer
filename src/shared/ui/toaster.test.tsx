import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { sayUndo } from './say'
import { Toaster } from './Toaster'

await allLocalesReady()

it('gives the focus to the title after Undo', async () => {
  await render(
    <>
      <main>
        <h1 tabIndex={-1}>Songs</h1>
      </main>
      <Toaster />
    </>,
  )
  sayUndo('3 archived', () => undefined)
  await page.getByRole('button', { name: 'Undo' }).click()
  await expect.element(page.getByRole('heading', { name: 'Songs' })).toHaveFocus()
})
