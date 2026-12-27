import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ShortcutsProvider, useShortcuts } from '@/shared/lib/shortcuts'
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

function Editor({ undo }: { undo: () => void }) {
  useShortcuts('Editor', [{ label: 'Undo', combo: { code: 'KeyZ', mod: true }, run: undo }])
  return null
}

it('takes the action back with Ctrl+Z', async () => {
  const undo = vi.fn()
  await render(
    <ShortcutsProvider mac={false}>
      <Toaster />
    </ShortcutsProvider>,
  )
  sayUndo('3 archived', undo)
  await expect.element(page.getByRole('button', { name: 'Undo' })).toBeVisible()
  await userEvent.keyboard('{Control>}z{/Control}')
  await expect.poll(() => undo.mock.calls.length).toBe(1)
})

it('leaves Ctrl+Z to an editor and to a text field', async () => {
  const undo = vi.fn()
  const undoNote = vi.fn()
  await render(
    <ShortcutsProvider mac={false}>
      <Editor undo={undoNote} />
      <input aria-label="Name" />
      <Toaster />
    </ShortcutsProvider>,
  )
  sayUndo('Take deleted', undo)
  await expect.element(page.getByRole('button', { name: 'Undo' })).toBeVisible()
  await userEvent.keyboard('{Control>}z{/Control}')
  expect(undoNote).toHaveBeenCalledOnce()
  await page.getByRole('textbox', { name: 'Name' }).click()
  await userEvent.keyboard('{Control>}z{/Control}')
  expect(undo).not.toHaveBeenCalled()
})
