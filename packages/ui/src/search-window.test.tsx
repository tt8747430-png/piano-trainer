import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { localeReady } from '@/shared/i18n'
import '@/styles/index.css'
import { SearchWindow } from './SearchWindow'

await localeReady

const run = () => {}

it('lists what can be used before what can’t, each in its own order', async () => {
  await render(
    <SearchWindow
      open
      onOpenChange={() => {}}
      title="Search"
      placeholder="Search"
      groups={[
        {
          title: 'Actions',
          items: [
            { id: 'system', label: 'System text', reason: 'Select a note with text.', run },
            { id: 'text', label: 'Text', run },
            { id: 'bold', label: 'Bold text', reason: 'Select a note with text.', run },
            { id: 'only', label: 'Text only', run },
            { id: 'figures', label: 'Figured bass', detail: 'Text', run },
          ],
        },
      ]}
      empty={() => null}
    />,
  )
  await userEvent.type(page.getByRole('combobox'), 'text')
  await expect
    .poll(() =>
      page
        .getByRole('option')
        .elements()
        .map((each) => each.textContent),
    )
    .toEqual([
      expect.stringMatching(/^Text$/),
      expect.stringMatching(/^Text only/),
      expect.stringMatching(/^System text/),
      expect.stringMatching(/^Bold text/),
      expect.stringMatching(/^Figured bass/),
    ])
})
