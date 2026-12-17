import type { AdminAccount, ErrorEntry } from '@/shared/api/admin'
import type { Counts } from '@/shared/lib/content-source'
import { groupErrors } from './group-errors'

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

const WEEK = 7 * 24 * 60 * 60 * 1000

export function overviewOf(
  {
    accounts,
    errors,
    reports,
    drafts,
    texts,
  }: {
    accounts: readonly AdminAccount[]
    errors: readonly ErrorEntry[]
    reports: readonly { readonly reportedAt: string }[]
    drafts: readonly { readonly published: boolean }[]
    texts: readonly Pick<Counts, 'untranslated' | 'fuzzy'>[]
  },
  now: Date,
  page = 50,
): Overview {
  const since = now.getTime() - WEEK
  const inWeek = (at: string | null) => at !== null && Date.parse(at) >= since
  const inWeekBefore = (at: string) => Date.parse(at) >= since - WEEK && Date.parse(at) < since
  const full = accounts.length >= page
  const active = accounts.filter((each) => inWeek(each.lastSignInAt)).length
  const weekErrors = errors.filter((each) => inWeek(each.at))
  return {
    accounts: full ? `${page}+` : String(accounts.length),
    newThisWeek: accounts.filter((each) => inWeek(each.joinedAt)).length,
    newLastWeek: accounts.filter((each) => inWeekBefore(each.joinedAt)).length,
    activeThisWeek: active,
    activeShare:
      full || accounts.length === 0 ? null : Math.round((active / accounts.length) * 100),
    reports: reports.length,
    oldestReportAt: reports.reduce<string | null>(
      (oldest, each) => (oldest === null || each.reportedAt < oldest ? each.reportedAt : oldest),
      null,
    ),
    errorsThisWeek: weekErrors.length,
    errorKinds: groupErrors(weekErrors).length,
    unpublished: drafts.filter((each) => !each.published).length,
    textsLeft: texts.reduce((sum, { untranslated, fuzzy }) => sum + untranslated + fuzzy, 0),
  }
}
