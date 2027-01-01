import '@/styles/index.css'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ItemTable, type TableSorting } from './ItemTable'

await allLocalesReady()

const SONGS = [
  { id: 'minuet', name: 'Minuet' },
  { id: 'waltz', name: 'Waltz' },
  { id: 'gigue', name: 'Gigue' },
]

function Songs({ picking = false }: { picking?: boolean }) {
  const [sort, setSort] = useState<Pick<TableSorting, 'by' | 'direction'>>({
    by: null,
    direction: 'ascending',
  })
  const [open, setOpen] = useState(true)
  const [chosen, setChosen] = useState<readonly string[]>([])
  return (
    <ItemTable
      label="Songs"
      columns={[{ id: 'name', label: 'Name', sort: 'name', cell: (song) => song.name }]}
      groups={[
        { id: 'all', name: 'All', fold: { open, toggle: () => setOpen(!open) }, rows: SONGS },
      ]}
      nameOf={(song) => song.name}
      rowLink={(song) => <a href={`#${song.id}`} />}
      sorting={{ ...sort, onSort: (by, direction) => setSort({ by, direction }) }}
      {...(picking
        ? {
            selection: {
              has: (id: string) => chosen.includes(id),
              choose: (ids: readonly string[], on: boolean) =>
                setChosen([...chosen.filter((id) => !ids.includes(id)), ...(on ? ids : [])]),
            },
          }
        : {})}
    />
  )
}

it('sorts by a heading, and the other way on the second press', async () => {
  await render(<Songs />)
  const heading = page.getByRole('columnheader', { name: 'Name' })
  await page.getByRole('button', { name: 'Name' }).click()
  await expect.element(heading).toHaveAttribute('aria-sort', 'ascending')
  await page.getByRole('button', { name: 'Name' }).click()
  await expect.element(heading).toHaveAttribute('aria-sort', 'descending')
})

it('opens a row by its link, and folds a group', async () => {
  await render(<Songs />)
  await expect
    .element(page.getByRole('link', { name: 'Minuet' }))
    .toHaveAttribute('href', '#minuet')
  await page.getByRole('button', { name: 'All' }).click()
  await expect.element(page.getByRole('link', { name: 'Minuet' })).not.toBeInTheDocument()
})

it('selects whole rows while selecting', async () => {
  await render(<Songs picking />)
  await page.getByRole('checkbox', { name: 'Waltz' }).click()
  await expect.element(page.getByRole('checkbox', { name: 'Waltz' })).toBeChecked()
  await expect.element(page.getByRole('link')).not.toBeInTheDocument()
})

it('selects the rows between two with Shift, and lets them go the same way', async () => {
  await render(<Songs picking />)
  const ticks = () =>
    page
      .getByRole('checkbox')
      .elements()
      .map((row) => row.getAttribute('aria-checked') === 'true')
  await page.getByRole('checkbox', { name: 'Minuet' }).click()
  await page.getByRole('checkbox', { name: 'Gigue' }).click({ modifiers: ['Shift'] })
  await expect.poll(ticks).toEqual([true, true, true])
  await page.getByRole('checkbox', { name: 'Waltz' }).click({ modifiers: ['Shift'] })
  await expect.poll(ticks).toEqual([true, false, false])
})

it('gives a narrow table’s first column all the room, with a named group too', async () => {
  const width = async (name?: string) => {
    const screen = await render(
      <div style={{ width: 400 }}>
        <ItemTable
          label="Songs"
          columns={[
            { id: 'title', label: 'Title', cell: () => 'Minuet' },
            { id: 'key', label: 'Key', cell: () => 'G' },
            { id: 'level', label: 'Level', cell: () => 'Easy' },
          ]}
          groups={[{ id: 'all', rows: [{ id: 'minuet' }], ...(name ? { name } : {}) }]}
          nameOf={(item) => item.id}
          rowLink={() => <a href="#minuet" />}
          rowActions={() => null}
        />
      </div>,
    )
    const own = page.getByRole('columnheader', { name: 'Title' }).element().clientWidth
    await screen.unmount()
    return own
  }
  expect(await width('Bach')).toBe(await width())
})
