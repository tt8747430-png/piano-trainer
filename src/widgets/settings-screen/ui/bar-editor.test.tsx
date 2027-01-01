import { useState } from 'react'
import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import type { BarAction } from '@/entities/settings'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { BarEditor } from './BarEditor'

await allLocalesReady()

afterEach(() => i18n.changeLanguage('en'))

it.each([
  ['en', ['Remove Add to playlist', 'Add to playlist: drag to reorder', 'Add Export']],
  ['ru', ['Убрать «В плейлист»', '«В плейлист»: перетащите, чтобы изменить порядок']],
])('names the action on every button of the toolbar editor in %s', async (language, names) => {
  await i18n.changeLanguage(language)
  await render(
    <BarEditor
      surface="select.songs"
      bar={['favourite', 'move']}
      title="Songs"
      onChange={() => undefined}
    />,
  )
  for (const name of names)
    await expect.element(page.getByRole('button', { name, exact: true })).toBeVisible()
})

function Editable() {
  const [bar, setBar] = useState<readonly BarAction[]>(['favourite', 'move', 'archive'])
  return (
    <BarEditor
      surface="select.songs"
      bar={bar}
      title="Songs"
      onChange={(next) => setBar(next ?? [])}
    />
  )
}

it('hands the focus to the next action when one is removed or added', async () => {
  await render(<Editable />)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  button('Remove Favourite').element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(button('Remove Add to playlist')).toHaveFocus()
  button('Add Favourite').element().focus()
  await userEvent.keyboard('{Enter}')
  await expect.element(button('Add Export')).toHaveFocus()
})
