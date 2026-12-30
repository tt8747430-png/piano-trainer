export const NOTICE_KINDS = ['level', 'tier', 'milestone', 'streak', 'accuracy'] as const
export type NoticeKind = (typeof NOTICE_KINDS)[number]

export interface Notice {
  readonly id: string
  readonly kind: NoticeKind
  readonly ref: string
  readonly at: string
  readonly read: boolean
}

export const NOTICES_KEPT = 100

export const noticeOf = (kind: NoticeKind, ref: string, at: string): Notice => ({
  id: `${kind}:${ref}`,
  kind,
  ref,
  at,
  read: false,
})

export function withNotices(notices: readonly Notice[], added: readonly Notice[]): Notice[] {
  const held = new Set(notices.map((notice) => notice.id))
  const fresh = added.filter((notice) => !held.has(notice.id) && (held.add(notice.id), true))
  return [...fresh.toReversed(), ...notices].slice(0, NOTICES_KEPT)
}

export function withNoticesBack(notices: readonly Notice[], removed: readonly Notice[]): Notice[] {
  const held = new Set(notices.map((notice) => notice.id))
  return [...notices, ...removed.filter((notice) => !held.has(notice.id))]
    .toSorted((one, other) => other.at.localeCompare(one.at))
    .slice(0, NOTICES_KEPT)
}
