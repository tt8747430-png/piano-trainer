import { describe, expect, it } from 'vitest'
import { authProblem, type AuthProblem } from './auth-problem'

const REFUSED: readonly (readonly [string, AuthProblem])[] = [
  ['invalid_credentials', 'wrongCredentials'],
  ['user_already_exists', 'emailTaken'],
  ['email_exists', 'emailTaken'],
  ['weak_password', 'weakPassword'],
  ['over_request_rate_limit', 'tooManyTries'],
  ['over_email_send_rate_limit', 'tooManyTries'],
  ['email_not_confirmed', 'unconfirmed'],
]

describe('authProblem', () => {
  it.each(REFUSED)('reads the refusal %s as %s', (code, problem) => {
    expect(authProblem({ ok: false, reason: 'refused', code })).toBe(problem)
  })

  it('reads a refusal with a code it does not know as refused', () => {
    expect(authProblem({ ok: false, reason: 'refused', code: 'same_password' })).toBe('refused')
    expect(authProblem({ ok: false, reason: 'refused' })).toBe('refused')
  })

  it('keeps offline and failed as they are', () => {
    expect(authProblem({ ok: false, reason: 'offline' })).toBe('offline')
    expect(authProblem({ ok: false, reason: 'failed', code: 'invalid_credentials' })).toBe('failed')
  })
})
