import { useCallback } from 'react'
import type { NetResult } from '@/shared/api/network'
import { useAdmin } from '@/shared/lib/admin'
import { catalogCounts } from '@/shared/lib/content-source'
import { useContentEditing } from '@/shared/lib/content-editing'
import { useContentSources } from '@/shared/lib/content-sources'
import { overviewOf, WEEK, type Overview } from './overview'
import { createVisitMemory, useLoaded } from '@/shared/lib'

const VISITS = createVisitMemory<Overview>()

export function useOverview() {
  const admin = useAdmin()
  const editing = useContentEditing()
  const sources = useContentSources()
  const load = useCallback(async (): Promise<NetResult<Overview>> => {
    const now = new Date()
    const [accounts, weekErrors, reports, drafts, texts] = await Promise.all([
      admin.accounts(''),
      admin.errorsSince(new Date(now.getTime() - WEEK).toISOString()),
      admin.reports(),
      editing.drafts(),
      sources.list(),
    ])
    if (!accounts.ok) return accounts
    if (!weekErrors.ok) return weekErrors
    if (!reports.ok) return reports
    if (!drafts.ok) return drafts
    return {
      ok: true,
      value: overviewOf(
        {
          accounts: accounts.value,
          weekErrors: weekErrors.value,
          reports: reports.value,
          drafts: drafts.value,
          texts: texts.ok
            ? texts.value.flatMap(({ catalogs }) =>
                catalogs.ru ? [catalogCounts(catalogs.ru)] : [],
              )
            : [],
        },
        now,
      ),
    }
  }, [admin, editing, sources])
  return useLoaded(load, { memory: VISITS, source: admin })
}
