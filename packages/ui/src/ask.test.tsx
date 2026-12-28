import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { askName, confirm } from './ask'
import { AskHost } from './AskHost'

await allLocalesReady()

const FOLDER = { title: 'New folder', label: 'Name', action: 'Create' }
const field = page.getByRole('textbox', { name: 'Name' })
const create = page.getByRole('button', { name: 'Create' })
const dialog = page.getByRole('dialog', { name: 'New folder' })

it('saves the name without its outer spaces and closes', async () => {
  await render(<AskHost />)
  const save = vi.fn<(name: string) => null>(() => null)
  askName({ ...FOLDER, start: 'Scales', save })
  await expect.element(field).toHaveValue('Scales')
  await userEvent.fill(field, ' Études ')
  await create.click()
  expect(save).toHaveBeenCalledExactlyOnceWith('Études')
  await expect.element(dialog).not.toBeInTheDocument()
})

it('stays open and says what went wrong until the name changes', async () => {
  await render(<AskHost />)
  askName({ ...FOLDER, start: 'Scales', save: () => Promise.resolve('That name is taken.') })
  await create.click()
  await expect.element(page.getByText('That name is taken.')).toBeVisible()
  await userEvent.fill(field, 'Arpeggios')
  await expect.element(page.getByText('That name is taken.')).not.toBeInTheDocument()
  await expect.element(dialog).toBeVisible()
})

it('takes an empty name only when it is optional', async () => {
  await render(<AskHost />)
  askName({ ...FOLDER, save: () => null })
  await expect.element(create).toBeDisabled()
  askName({ ...FOLDER, optional: true, save: () => null })
  await expect.element(create).toBeEnabled()
})

it('answers no when the learner goes back a page', async () => {
  await render(<AskHost />)
  const answered = confirm({ title: 'Delete it?', body: 'It goes for good.', action: 'Delete' })
  await expect.element(page.getByRole('alertdialog')).toBeVisible()
  window.dispatchEvent(new PopStateEvent('popstate'))
  await expect(answered).resolves.toBe(false)
})

it('answers yes', async () => {
  await render(<AskHost />)
  const answered = confirm({ title: 'Delete it?', body: 'It goes for good.', action: 'Delete' })
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect(answered).resolves.toBe(true)
})
