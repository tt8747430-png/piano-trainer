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

it.each([
  [
    'the very name, one that begins so, one with such a word, then one that holds it',
    'стан',
    [/^Стан$/, /^Стан крупнее/, /^Нотный стан/, /^Подстановка/],
  ],
  ['a name that holds it, without the descriptions that do', 'танов', [/^Подстановка/]],
  ['a description that holds it, when no name does', 'тановить', [/^Пауза/]],
])('puts first %s', async (_what, query, order) => {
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
            { id: 'pause', label: 'Пауза', alsoCalled: 'Остановить игру', run },
            { id: 'swap', label: 'Подстановка', run },
            { id: 'staff', label: 'Нотный стан', run },
            { id: 'size', label: 'Стан крупнее', run },
            { id: 'one', label: 'Стан', run },
          ],
        },
      ]}
      empty={() => null}
    />,
  )
  await userEvent.type(page.getByRole('combobox'), query)
  await expect
    .poll(() =>
      page
        .getByRole('option')
        .elements()
        .map((each) => each.textContent),
    )
    .toEqual(order.map((name) => expect.stringMatching(name)))
})
