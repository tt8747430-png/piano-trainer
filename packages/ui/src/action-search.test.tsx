import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { ActionSearch } from './ActionSearch'
import { allLocalesReady } from '@/shared/i18n'

it('finds by name first, then by what the description says', async () => {
  await allLocalesReady()
  const run = () => undefined
  const icon = () => null
  await render(
    <ActionSearch
      open
      onOpenChange={run}
      actions={[
        { id: 'a', label: 'Kbd', detail: 'A key on the computer keyboard.', icon, run },
        { id: 'b', label: 'PianoKeyboard', detail: 'Play on it.', icon, run },
        { id: 'c', label: 'Avatar', detail: 'A person.', icon, run },
      ]}
    />,
  )
  await page.getByRole('combobox').fill('keyboard')
  const found = () =>
    page
      .getByRole('option')
      .elements()
      .map((each) => each.textContent)
  await expect.poll(() => found().length).toBe(2)
  expect(found()[0]).toContain('PianoKeyboard')
})
