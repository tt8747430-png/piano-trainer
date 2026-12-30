import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { askName, confirm } from './ask'
import { AskHost } from './AskHost'
import { ReportErrorContext } from './lib/report-error'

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

it('takes an empty name only when it is optional, and otherwise asks for one', async () => {
  await render(<AskHost />)
  askName({ ...FOLDER, save: () => null })
  await expect.element(create).toBeDisabled()
  await expect.element(create).toHaveAccessibleDescription('Enter a name first.')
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

const rests = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

function held() {
  let answer: (said: string | null) => void = () => undefined
  const saving = new Promise<string | null>((resolve) => {
    answer = resolve
  })
  return { saving, answer: (said: string | null) => answer(said) }
}

it('stays open while it saves, for Escape and for Back, and says what went wrong', async () => {
  await render(<AskHost />)
  const { saving, answer } = held()
  askName({ ...FOLDER, start: 'Scales', save: () => saving })
  await create.click()
  await userEvent.keyboard('{Escape}')
  window.dispatchEvent(new PopStateEvent('popstate'))
  await rests(500)
  answer('That name is taken.')
  await expect.element(page.getByText('That name is taken.')).toBeVisible()
  await userEvent.keyboard('{Escape}')
  await expect.element(dialog).not.toBeInTheDocument()
})

it('says so and reports it when the act throws, and keeps the focus on its button', async () => {
  const report = vi.fn<(thrown: unknown, path: string) => void>()
  await render(
    <ReportErrorContext value={report}>
      <AskHost />
    </ReportErrorContext>,
  )
  const lost = new Error('The connection was lost')
  let fail: () => void = () => undefined
  const act = () =>
    new Promise<null>((_, reject) => {
      fail = () => reject(lost)
    })
  void confirm({ title: 'Delete it?', body: 'It goes for good.', action: 'Delete', act })
  const button = page.getByRole('button', { name: 'Delete' })
  await button.click()
  await expect.element(button).toBeDisabled()
  await expect.element(button).toHaveFocus()
  fail()
  await expect
    .element(page.getByText('That didn’t go through. Check your connection and try again.'))
    .toBeVisible()
  await expect.element(button).toHaveFocus()
  expect(report).toHaveBeenCalledExactlyOnceWith(lost, window.location.pathname)
})

it('leaves nothing listening to a signal once it is answered', async () => {
  await render(<AskHost />)
  const { signal } = new AbortController()
  const added = vi.spyOn(signal, 'addEventListener')
  const removed = vi.spyOn(signal, 'removeEventListener')
  const answered = confirm({ title: 'Delete it?', body: 'For good.', action: 'Delete', signal })
  await page.getByRole('button', { name: 'Delete' }).click()
  await expect(answered).resolves.toBe(true)
  expect(added).toHaveBeenCalledOnce()
  expect(removed).toHaveBeenCalledWith('abort', added.mock.calls[0]?.[1])
})
