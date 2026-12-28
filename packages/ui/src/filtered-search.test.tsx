import '@/styles/index.css'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { FilteredSearch } from './FilteredSearch'
import { filterOf } from './search-filter'

await allLocalesReady()

function Library() {
  const [sort, setSort] = useState('played')
  const [key, setKey] = useState('d')
  return (
    <FilteredSearch
      at="row"
      search={{ value: '', onChange: () => undefined, label: 'Search songs' }}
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
          counts: false,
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
      showLabel="Show 3 songs"
      onClear={() => setKey('any')}
    />
  )
}

it('counts the filters that are on, not the sorting, and a chip turns its filter off', async () => {
  await render(<Library />)
  await expect.element(page.getByRole('button', { name: 'Filters: 1 on' })).toBeVisible()
  await page.getByRole('button', { name: 'Remove D major' }).click()
  await expect.element(page.getByRole('button', { name: 'Sort and filter' })).toBeVisible()
  await expect.element(page.getByRole('button', { name: 'Remove D major' })).not.toBeInTheDocument()
})
