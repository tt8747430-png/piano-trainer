import { Suspense } from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { allLocalesReady, useEveryLocale, useFixedT } from './index'

await allLocalesReady()

it.each([
  ['one language', () => useFixedT('ru', 'common')('undo')],
  ['every language', () => useEveryLocale('common')((t) => t('undo')).ru],
])('draws words that are here at once, without the waiting look: %s', async (_, useWord) => {
  const waited = vi.fn(() => null)
  const Waiting = () => waited()
  const Word = () => <p>{useWord()}</p>
  const screen = await render(
    <Suspense fallback={<Waiting />}>
      <Word />
    </Suspense>,
  )
  await expect.element(screen.getByText('Отменить')).toBeVisible()
  expect(waited).not.toHaveBeenCalled()
})
