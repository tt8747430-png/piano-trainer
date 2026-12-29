import { expect, it } from 'vitest'
import { waitingIn } from './waiting'

it('counts the errors as the log lists them, one per kind', () => {
  const waiting = waitingIn({
    accounts: '3',
    newThisWeek: 0,
    newLastWeek: 0,
    activeThisWeek: 0,
    activeShare: null,
    reports: 0,
    oldestReportAt: null,
    errorsThisWeek: 3,
    errorKinds: 2,
    unpublished: 0,
    textsLeft: 0,
  })
  expect(waiting).toEqual({ errors: 2 })
})
