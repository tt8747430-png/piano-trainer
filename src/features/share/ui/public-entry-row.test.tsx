import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { figureBook } from '@/entities/pattern'
import type { PublicEntry } from '@/shared/api/public-library'
import { allLocalesReady } from '@/shared/i18n'
import '@/styles/index.css'
import { PublicEntryRow } from './PublicEntryRow'

await allLocalesReady()

it('says what the right hand plays in a shared pattern', async () => {
  const { rh } = figureBook()
  const [figure] = rh.ids
  if (figure === undefined) throw new Error('The test content has no right-hand figure')
  const pattern: PublicEntry = {
    id: 'p',
    kind: 'pattern',
    title: 'Slow blues',
    authorId: 'author',
    authorName: 'Clara',
    authorAvatar: null,
    saves: 0,
    publishedAt: '2026-01-01T00:00:00Z',
    rating: null,
    meta: { rh: figure },
  }
  await render(<PublicEntryRow entry={pattern} />)
  await expect.element(page.getByText(rh.get(figure).name.en)).toBeVisible()
})
