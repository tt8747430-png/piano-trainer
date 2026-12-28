import { expect, it } from 'vitest'
import { overviewOf } from './overview'

it('counts a draft of something already published as unpublished work', () => {
  const overview = overviewOf(
    {
      accounts: [],
      errors: [],
      reports: [],
      texts: [],
      drafts: [{ published: true }, { published: false }],
    },
    new Date('2026-12-29T00:00:00Z'),
  )
  expect(overview.unpublished).toBe(2)
})
