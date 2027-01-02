import { isRecord } from '@/shared/lib'
import { accountOf, type KnownUser } from './account-of'
import type { Account } from './types'

const REFRESHED_BEFORE_MS = 90_000

const isUser = (value: unknown): value is KnownUser =>
  isRecord(value) &&
  typeof value.id === 'string' &&
  isRecord(value.app_metadata) &&
  isRecord(value.user_metadata)

function parsed(saved: string): unknown {
  try {
    return JSON.parse(saved)
  } catch {
    return undefined
  }
}

export function savedAccount(read: () => string | null): Account | null | 'ask' {
  let saved: string | null
  try {
    saved = read()
  } catch {
    return 'ask'
  }
  if (saved === null) return null
  const session = parsed(saved)
  if (!isRecord(session) || !isUser(session.user)) return 'ask'
  const { expires_at, access_token, refresh_token } = session
  const lasts =
    typeof access_token === 'string' &&
    typeof refresh_token === 'string' &&
    typeof expires_at === 'number' &&
    expires_at * 1000 - Date.now() > REFRESHED_BEFORE_MS
  return lasts ? accountOf(session.user) : 'ask'
}
