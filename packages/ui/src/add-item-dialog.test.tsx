import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { Music } from 'lucide-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { AddItemDialog } from './AddItemDialog'
import { Button } from './Button'

await allLocalesReady()

const shown = (save: (name: string) => Promise<string | null>, onPick = () => undefined) =>
  render(
    <AddItemDialog
      button={<Button>Add</Button>}
      title="New lesson"
      createLabel="Create"
      maxLength={12}
      found={{
        groups: [{ title: 'Lessons', icon: Music, items: [{ key: 'a', title: 'Triads' }] }],
        onPick,
      }}
      save={save}
    />,
  )
const rests = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))
const dialog = page.getByRole('dialog', { name: 'New lesson' })
const name = page.getByRole('textbox', { name: 'Name' })
const create = page.getByRole('button', { name: 'Create' })

it('stays open while it saves, and closes when that is done', async () => {
  let done: (said: string | null) => void = () => undefined
  await shown(
    () =>
      new Promise((resolve) => {
        done = resolve
      }),
  )
  await page.getByRole('button', { name: 'Add' }).click()
  await userEvent.fill(name, 'Scales')
  await create.click()
  await userEvent.keyboard('{Escape}')
  await rests(500)
  await expect.element(dialog).toBeVisible()
  done(null)
  await expect.element(dialog).not.toBeInTheDocument()
})

it('says so when the save throws', async () => {
  await shown(() => Promise.reject(new Error('The connection was lost')))
  await page.getByRole('button', { name: 'Add' }).click()
  await userEvent.fill(name, 'Scales')
  await create.click()
  await expect
    .element(page.getByText('That didn’t go through. Check your connection and try again.'))
    .toBeVisible()
})

it('picks one that is there already', async () => {
  const onPick = vi.fn(() => undefined)
  await shown(() => Promise.resolve(null), onPick)
  await page.getByRole('button', { name: 'Add' }).click()
  await page.getByRole('button', { name: 'Triads' }).click()
  expect(onPick).toHaveBeenCalledExactlyOnceWith('a')
  await expect.element(dialog).not.toBeInTheDocument()
})

it('takes no more of a name than is kept', async () => {
  await shown(() => Promise.resolve(null))
  await page.getByRole('button', { name: 'Add' }).click()
  await expect.element(name).toHaveAttribute('maxlength', '12')
})
