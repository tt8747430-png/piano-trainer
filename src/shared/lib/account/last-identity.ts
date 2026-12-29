import type { LearnerProfile } from '@/shared/api/profile'
import { safeLocalStorage } from '../safe-storage'
import { isRecord } from '../saved'

const KEY = 'pt-last-identity'
const GUEST = 'guest'

export type LastIdentity = Pick<LearnerProfile, 'name' | 'avatar'>

function saved(): unknown {
  try {
    return JSON.parse(safeLocalStorage().getItem(KEY) ?? 'null')
  } catch {
    return null
  }
}

function identityOf(kept: unknown): LastIdentity | null {
  if (!isRecord(kept) || typeof kept.name !== 'string') return null
  return { name: kept.name, avatar: typeof kept.avatar === 'string' ? kept.avatar : null }
}

export function lastIdentity(account: string): LastIdentity | null {
  const kept = saved()
  return isRecord(kept) && kept.account === account ? identityOf(kept) : null
}

export function lastHere(): LastIdentity | 'guest' | 'unknown' {
  const kept = saved()
  return kept === GUEST ? 'guest' : (identityOf(kept) ?? 'unknown')
}

export function keepIdentity(account: string, { name, avatar }: LastIdentity): void {
  const builtIn = avatar?.includes('://') ? null : avatar
  safeLocalStorage().setItem(KEY, JSON.stringify({ account, name, avatar: builtIn }))
}

export const keepGuest = (): void => safeLocalStorage().setItem(KEY, JSON.stringify(GUEST))
