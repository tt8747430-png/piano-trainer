import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { RenameField } from '@piano/ui'

it.each([
  ['keeps a new name on Enter', 'Coda{Enter}', 'Coda'],
  ['keeps a new name when the focus leaves', 'Coda{Tab}', 'Coda'],
  ['leaves the name on Escape', 'Coda{Escape}', null],
  ['says nothing when the name is the same', 'Intro{Enter}', null],
])('%s', async (_, keys, kept) => {
  const onDone = vi.fn()
  await render(<RenameField label="Title" name="Intro" onDone={onDone} />)
  const field = page.getByRole('textbox', { name: 'Title' })
  await expect.element(field).toHaveFocus()
  await userEvent.clear(field)
  await userEvent.keyboard(keys)
  expect(onDone.mock.calls[0]).toEqual([kept])
})
