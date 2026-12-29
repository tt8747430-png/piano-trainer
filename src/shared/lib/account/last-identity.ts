import type { LearnerProfile } from '@/shared/api/profile'
import { safeLocalStorage } from '../safe-storage'
import { isRecord } from '../saved'

const KEY = 'pt-last-identity'

export type LastIdentity = Pick<LearnerProfile, 'name' | 'avatar'>

export function lastIdentity(account: string): LastIdentity | null {
  try {
    const saved: unknown = JSON.parse(safeLocalStorage().getItem(KEY) ?? 'null')
    if (!isRecord(saved) || saved.account !== account || typeof saved.name !== 'string') return null
    return { name: saved.name, avatar: typeof saved.avatar === 'string' ? saved.avatar : null }
  } catch {
    return null
  }
}

export function keepIdentity(account: string, { name, avatar }: LastIdentity): void {
  const builtIn = avatar?.includes('://') ? null : avatar
  safeLocalStorage().setItem(KEY, JSON.stringify({ account, name, avatar: builtIn }))
}

export const forgetIdentity = (): void => safeLocalStorage().removeItem(KEY)
