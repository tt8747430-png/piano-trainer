import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { i18n } from '@/shared/i18n'
import { typedEntry } from './index-entries'
import { indexWordsReady, useIndexNames } from './use-index'

function Names() {
  const names = useIndexNames()
  return (
    <>
      <p>{names.interval('P5').names.join(' / ')}</p>
      <p>{names.pageNames('metronome').join(' / ')}</p>
    </>
  )
}

it("searches in both languages without the admin area's words, which are not kept offline", async () => {
  await indexWordsReady()
  await render(<Names />)
  await expect.element(page.getByText('Perfect fifth / Чистая квинта')).toBeVisible()
  expect(i18n.hasResourceBundle('ru', 'admin')).toBe(false)
})

it('knows the metronome by what is set in it, in both languages', async () => {
  await indexWordsReady()
  await render(<Names />)
  await expect.element(page.getByText(/Volume.*Громкость/)).toBeVisible()
})

function Typed({ query }: { query: string }) {
  const entry = typedEntry(query, useIndexNames())
  return <p>{entry ? `${entry.id} ${entry.detail ?? ''}` : 'nothing'}</p>
}

it.each([
  ['Cm', 'chords:min Cm'],
  ['Cm7', 'chords:m7 Cm7'],
  ['B#maj7', 'chords:maj7 B♯maj7'],
  ['G7 chord', 'chords:d7 G7'],
  ['аккорд Dm7', 'chords:m7 Dm7'],
  ['D minor scale', 'scales:natural D E F G A B♭ C'],
])('reads %s as the chord or scale it names', async (query, shown) => {
  await indexWordsReady()
  await render(<Typed query={query} />)
  await expect.element(page.getByText(shown)).toBeVisible()
})
