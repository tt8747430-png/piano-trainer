import { useCallback } from 'react'
import type { NetResult } from '@/shared/api/network'
import { useAdmin } from '@/shared/lib/admin'
import { catalogCounts } from '@/shared/lib/content-source'
import { useContentEditing } from '@/shared/lib/content-editing'
import { useContentSources } from '@/shared/lib/content-sources'
import { splitReports } from './group-errors'
import { overviewOf, type Overview } from './overview'
import { createVisitMemory, useLoaded } from '@/shared/lib'

const VISITS = createVisitMemory<Overview>()

export function useOverview() {
  const admin = useAdmin()
  const editing = useContentEditing()
  const sources = useContentSources()
  const load = useCallback(async (): Promise<NetResult<Overview>> => {
    const [accounts, errors, reports, drafts, texts] = await Promise.all([
      admin.accounts(''),
      admin.errors(),
      admin.reports(),
      editing.drafts(),
      sources.list(),
    ])
    if (!accounts.ok) return accounts
    if (!errors.ok) return errors
    if (!reports.ok) return reports
    if (!drafts.ok) return drafts
    return {
      ok: true,
      value: overviewOf(
        {
          accounts: accounts.value,
          errors: splitReports(errors.value).errors,
          reports: reports.value,
          drafts: drafts.value,
          texts: texts.ok
            ? texts.value.flatMap(({ catalogs }) =>
                catalogs.ru ? [catalogCounts(catalogs.ru)] : [],
              )
            : [],
        },
        new Date(),
      ),
    }
  }, [admin, editing, sources])
  return useLoaded(load, { memory: VISITS, source: admin })
}
