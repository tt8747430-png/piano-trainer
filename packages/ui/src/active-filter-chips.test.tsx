import '@/styles/index.css'
import { useState } from 'react'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ActiveFilterChips } from './ActiveFilterChips'

await allLocalesReady()

function Filters() {
  const [on, setOn] = useState(['Bach', 'Easy'])
  return (
    <main>
      <h1 tabIndex={-1}>Songs</h1>
      <ActiveFilterChips
        chips={on.map((name) => ({
          id: name,
          name,
          off: () => setOn(on.filter((each) => each !== name)),
        }))}
      />
    </main>
  )
}

it('moves on to the next chip, then to the title, when a filter is taken off by key', async () => {
  await render(<Filters />)
  await userEvent.tab()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('button', { name: 'Remove Easy' })).toHaveFocus()
  await userEvent.keyboard('{Enter}')
  await expect.element(page.getByRole('heading', { name: 'Songs' })).toHaveFocus()
})
