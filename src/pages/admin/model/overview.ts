import type { AdminAccount, ErrorEntry } from '@/shared/api/admin'
import type { Counts } from '@/shared/lib/content-source'

export interface Overview {
  readonly accounts: string
  readonly newThisWeek: number
  readonly newLastWeek: number
  readonly activeThisWeek: number
  readonly activeShare: number | null
  readonly reports: number
  readonly oldestReportAt: string | null
  readonly errorsThisWeek: number
  readonly errorKinds: number
  readonly unpublished: number
  readonly textsLeft: number
}

export const WEEK = 7 * 24 * 60 * 60 * 1000

export function overviewOf(
  {
    accounts,
    weekErrors,
    reports,
    drafts,
    texts,
  }: {
    accounts: readonly AdminAccount[]
    weekErrors: readonly Pick<ErrorEntry, 'message'>[]
    reports: readonly { readonly reportedAt: string }[]
    drafts: readonly unknown[]
    texts: readonly Pick<Counts, 'untranslated' | 'fuzzy'>[]
  },
  now: Date,
): Overview {
  const since = now.getTime() - WEEK
  const inWeek = (at: string | null) => at !== null && Date.parse(at) >= since
  const inWeekBefore = (at: string) => Date.parse(at) >= since - WEEK && Date.parse(at) < since
  const active = accounts.filter((each) => inWeek(each.lastSignInAt)).length
  return {
    accounts: String(accounts.length),
    newThisWeek: accounts.filter((each) => inWeek(each.joinedAt)).length,
    newLastWeek: accounts.filter((each) => inWeekBefore(each.joinedAt)).length,
    activeThisWeek: active,
    activeShare: accounts.length === 0 ? null : Math.round((active / accounts.length) * 100),
    reports: reports.length,
    oldestReportAt: reports.reduce<string | null>(
      (oldest, each) => (oldest === null || each.reportedAt < oldest ? each.reportedAt : oldest),
      null,
    ),
    errorsThisWeek: weekErrors.length,
    errorKinds: new Set(weekErrors.map(({ message }) => message)).size,
    unpublished: drafts.length,
    textsLeft: texts.reduce((sum, { untranslated, fuzzy }) => sum + untranslated + fuzzy, 0),
  }
}
