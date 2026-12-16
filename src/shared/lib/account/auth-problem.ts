import type { NetFailed } from '@/shared/api/network'

export type AuthProblem =
  | 'wrongCredentials'
  | 'emailTaken'
  | 'weakPassword'
  | 'tooManyTries'
  | 'unconfirmed'
  | 'refused'
  | 'offline'
  | 'failed'

const REFUSALS: ReadonlyMap<string, AuthProblem> = new Map([
  ['invalid_credentials', 'wrongCredentials'],
  ['user_already_exists', 'emailTaken'],
  ['email_exists', 'emailTaken'],
  ['weak_password', 'weakPassword'],
  ['over_request_rate_limit', 'tooManyTries'],
  ['over_email_send_rate_limit', 'tooManyTries'],
  ['email_not_confirmed', 'unconfirmed'],
])

export function authProblem(failed: NetFailed): AuthProblem {
  if (failed.reason !== 'refused') return failed.reason
  return (failed.code === undefined ? undefined : REFUSALS.get(failed.code)) ?? 'refused'
}
