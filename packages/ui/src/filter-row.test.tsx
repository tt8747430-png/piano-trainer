import '@/styles/index.css'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { FilterRow } from './FilterRow'
import { filterOf } from './search-filter'

await allLocalesReady()

function Library() {
  const [sort, setSort] = useState('played')
  const [key, setKey] = useState('d')
  return (
    <FilterRow
      filters={[
        filterOf({
          id: 'sort',
          title: 'Sort by',
          value: sort,
          options: [
            { value: 'title', label: 'Title' },
            { value: 'played', label: 'Played' },
          ],
          onChange: setSort,
        }),
        filterOf({
          id: 'key',
          title: 'Key',
          value: key,
          any: 'any',
          options: [
            { value: 'any', label: 'Any key' },
            { value: 'd', label: 'D major' },
          ],
          onChange: setKey,
        }),
      ]}
      onClear={() => setKey('any')}
    />
  )
}

it('offers each filter as a chip that names its choice and is taken off in place', async () => {
  await render(<Library />)
  await expect.element(page.getByRole('button', { name: 'Sort by: Played' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Key: D major' })).toBeVisible()
  page.getByRole('button', { name: 'Remove D major' }).element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('button', { name: 'Remove D major' })).not.toBeInTheDocument()
  await expect.element(page.getByRole('button', { name: 'Key: Any key' })).toHaveFocus()
})

it('sets a filter from the chip’s own list', async () => {
  await render(<Library />)
  await page.getByRole('button', { name: 'Key: D major' }).click()
  await page.getByRole('menuitemradio', { name: 'Any key' }).click()
  await expect.element(page.getByRole('button', { name: 'Key: Any key' })).toBeVisible()
})

it('leaves out a filter that has nothing to choose from', async () => {
  const level = { id: 'level', title: 'Level', any: 'any', onChange: () => {} }
  const any = { value: 'any', label: 'Any level' }
  const { container } = await render(
    <FilterRow filters={[filterOf({ ...level, value: 'any', options: [any] })]} />,
  )
  expect(container.textContent).toBe('')
})

it('draws no empty box when several filters are on and there is no Clear', async () => {
  const on = (id: string) =>
    filterOf({
      id,
      title: id,
      value: 'd',
      any: 'any',
      options: [
        { value: 'any', label: 'Any' },
        { value: 'd', label: 'D major' },
      ],
      onChange: () => {},
    })
  const { container } = await render(<FilterRow filters={[on('Key'), on('Scale')]} />)
  expect([...container.querySelectorAll('div')].filter((box) => !box.hasChildNodes())).toEqual([])
})
