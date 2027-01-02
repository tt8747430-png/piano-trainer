import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import '@/styles/index.css'
import { Listbox } from './Listbox'

const KEYS = ['A minor', 'D major', 'D minor', 'Drums'].map((name) => ({
  value: name,
  label: name,
}))

it.each([
  ['a name of two words, chosen only by the next Space', 'd mi', 'D minor'],
  ['the same letter again for the next name', 'dd', 'D minor'],
  ['the same letter three times', 'ddd', 'Drums'],
])('finds %s', async (_, typed, found) => {
  const onChange = vi.fn<(value: string) => void>()
  await render(<Listbox label="Key" value="A minor" options={KEYS} onChange={onChange} />)
  await userEvent.tab()
  await userEvent.keyboard(typed)
  await expect.element(page.getByRole('option', { name: found })).toHaveFocus()
  expect(onChange).not.toHaveBeenCalled()
  await userEvent.keyboard('{ArrowUp}{ArrowDown} ')
  expect(onChange.mock.calls).toEqual([[found]])
})

it('goes from its search to the first name found, or takes it with Enter', async () => {
  const many = Array.from({ length: 30 }, (_, at) => ({ value: `${at}`, label: `Étude ${at}` }))
  const onChange = vi.fn<(value: string) => void>()
  await render(<Listbox label="Song" searched value="0" options={many} onChange={onChange} />)
  const search = page.getByRole('searchbox')
  await search.fill('étude 2')
  await userEvent.keyboard('{ArrowDown}')
  await expect.element(page.getByRole('option', { name: 'Étude 2', exact: true })).toHaveFocus()
  expect(onChange).not.toHaveBeenCalled()
  await search.fill('étude 17')
  await userEvent.keyboard('{Enter}')
  expect(onChange.mock.calls).toEqual([['17']])
})
