import { expect, it } from 'vitest'
import { overviewOf } from './overview'

it('counts a draft of something already published as unpublished work', () => {
  const overview = overviewOf(
    {
      accounts: [],
      weekErrors: [],
      reports: [],
      texts: [],
      drafts: [{ published: true }, { published: false }],
    },
    new Date('2026-12-29T00:00:00Z'),
  )
  expect(overview.unpublished).toBe(2)
})

it('counts every account, past the first fifty too', () => {
  const now = new Date('2026-12-29T00:00:00Z')
  const seen = now.toISOString()
  const accounts = Array.from({ length: 60 }, (_, n) => ({
    id: String(n),
    email: '',
    name: '',
    role: 'learner' as const,
    joinedAt: seen,
    lastSignInAt: n < 30 ? seen : null,
  }))
  const overview = overviewOf({ accounts, weekErrors: [], reports: [], texts: [], drafts: [] }, now)
  expect(overview).toMatchObject({ accounts: '60', activeShare: 50 })
})
