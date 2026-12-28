import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { ShortcutsProvider } from './lib/shortcuts'
import { SearchBox } from './SearchBox'

await allLocalesReady()

it.each([
  ['an English', '/'],
  ['a Russian', '.'],
])('goes to the search on the slash key of %s keyboard', async (_, key) => {
  await render(
    <ShortcutsProvider>
      <SearchBox label="Search songs" screen="Songs" value="" onChange={() => undefined} />
    </ShortcutsProvider>,
  )
  document.body.dispatchEvent(new KeyboardEvent('keydown', { key, code: 'Slash', bubbles: true }))
  await expect.element(page.getByRole('searchbox', { name: 'Search songs' })).toHaveFocus()
})
