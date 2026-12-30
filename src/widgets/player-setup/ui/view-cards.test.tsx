import '@/styles/index.css'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { allLocalesReady } from '@/shared/i18n'
import { ViewCards } from './ViewCards'

await allLocalesReady()

it('says which views are off with each reason', async () => {
  await render(
    <ViewCards
      value="sheet"
      reasons={{
        diagrams: 'Needs chord symbols',
        grid: 'Needs chord symbols',
        lyrics: 'Needs lyrics',
      }}
      onChange={() => {}}
    />,
  )
  const lyrics = page.getByRole('radio', { name: 'Lyrics' }).element()
  const why = document.getElementById(lyrics.getAttribute('aria-describedby') ?? '')
  expect(why?.textContent).toBe('Diagrams, Grid: Needs chord symbols\nLyrics: Needs lyrics')
})
