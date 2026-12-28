import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { NameDialog } from './NameDialog'

await allLocalesReady()

const LESSONS = Array.from({ length: 40 }, (_, i) => `Lesson ${i + 1}`)

const opened = async () => {
  const onCreate = vi.fn<() => void>()
  await render(
    <NameDialog
      open
      onOpenChange={() => {}}
      title="New lesson"
      nameLabel="Name"
      name="Scales"
      onName={() => {}}
      submitLabel="Create lesson"
      onSubmit={onCreate}
    >
      <ul>
        {LESSONS.map((lesson) => (
          <li key={lesson}>{lesson}</li>
        ))}
      </ul>
    </NameDialog>,
  )
  return onCreate
}

it('shows no part of a long list under its button', async () => {
  await opened()
  const button = page.getByRole('button', { name: 'Create lesson' })
  await expect.element(button).toBeVisible()
  const { left, width, bottom } = button.element().getBoundingClientRect()
  const under = document.elementFromPoint(left + width / 2, bottom + 8)
  expect(under?.closest('li')).toBeNull()
  expect(under?.closest('form')).toBeNull()
})

it('creates on Enter and on the button', async () => {
  const onCreate = await opened()
  await page.getByRole('textbox', { name: 'Name' }).click()
  await userEvent.keyboard('{Enter}')
  expect(onCreate).toHaveBeenCalledTimes(1)
  await page.getByRole('button', { name: 'Create lesson' }).click()
  expect(onCreate).toHaveBeenCalledTimes(2)
})
