import { expect, it } from 'vitest'
import { createPiecesStore } from '@/entities/piece'
import { createMemoryStorage } from '@/shared/lib'
import { setIssueIgnored } from './ignored-issues'

it('keeps an ignored issue with its song after a reload, until it is no longer ignored', () => {
  const storage = createMemoryStorage()
  const opened = () => createPiecesStore({ storage, otherTabs: new EventTarget() })
  const store = opened()
  setIssueIgnored(store, 'amazing', 'barLong::0', true)
  setIssueIgnored(store, 'amazing', 'barLong::0', true)
  expect(opened().getState().ignoredIssues).toEqual({ amazing: ['barLong::0'] })
  setIssueIgnored(store, 'amazing', 'barLong::0', false)
  expect(opened().getState().ignoredIssues).toBeUndefined()
})
