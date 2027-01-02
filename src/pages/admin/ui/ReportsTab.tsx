import { Check } from 'lucide-react'
import { use, useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { Report } from '@/shared/api/admin'
import { REPORT_REASONS, type ReportReason } from '@/shared/api/public-library'
import { useAdmin } from '@/shared/lib/admin'
import { Badge, Button, confirm, Group, say, StatusMessage } from '@piano/ui'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { CountAgainContext } from '../model/count-again'
import { useChangeProblem } from '../model/use-change-problem'
import { FailureLine, LoadedState } from './LoadedState'
import { isOneOf } from '@piano/ui/lib'

const VISITS = createVisitMemory<readonly Report[]>()

const isReason = isOneOf<ReportReason>(REPORT_REASONS)

export function ReportsTab() {
  const { t } = useTranslation(['admin', 'songs'])
  const admin = useAdmin()
  const load = useCallback(() => admin.reports(), [admin])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin })
  const countAgain = use(CountAgainContext)
  const changed = useCallback(() => {
    reload()
    countAgain()
  }, [reload, countAgain])
  const { problem, after } = useChangeProblem(changed)
  const block = async (report: Report) => {
    const yes = await confirm({
      title: t('reports.blockTitle', { name: report.authorName }),
      body: t('reports.blockBody'),
      action: t('reports.block'),
      destructive: false,
    })
    if (!yes) return
    const result = await admin.block(report.authorId)
    after(result)
    if (result.ok) say(t('reports.blocked', { name: report.authorName }))
  }
  return (
    <div className="flex flex-col gap-4">
      {problem ? <FailureLine reason={problem} /> : null}
      <LoadedState loaded={loaded} reload={reload}>
        {(reports) =>
          reports.length === 0 ? (
            <StatusMessage
              icon={Check}
              title={t('reports.none')}
              description={t('reports.noneLine')}
            />
          ) : (
            <Group>
              {reports.map((report) => (
                <div
                  key={`${report.itemId} ${report.reporterId}`}
                  className="flex flex-col gap-2 px-4 py-3 leading-tight"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="min-w-0 flex-1 font-semibold">{report.itemTitle}</span>
                    {report.hidden ? <Badge>{t('reports.hidden')}</Badge> : null}
                  </div>
                  <span className="text-sm leading-tight text-muted-foreground">
                    {t('reports.byReason', {
                      name: report.authorName,
                      reason: isReason(report.reason)
                        ? t(`songs:public.reasons.${report.reason}`)
                        : report.reason,
                    })}
                  </span>
                  {report.note.trim() ? (
                    <p className="text-sm">{t('reports.note', { note: report.note.trim() })}</p>
                  ) : null}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <Button
                      tone="quiet"
                      onClick={() => void admin.hide(report.itemId, !report.hidden).then(after)}
                    >
                      {report.hidden ? t('reports.show') : t('reports.hide')}
                    </Button>
                    <Button
                      tone="quiet"
                      onClick={() =>
                        void admin.dismiss(report.itemId, report.reporterId).then((result) => {
                          after(result)
                          if (result.ok) say(t('reports.dismissed'))
                        })
                      }
                    >
                      {t('reports.dismiss')}
                    </Button>
                    <Button tone="quiet" onClick={() => void block(report)}>
                      {t('reports.block')}
                    </Button>
                  </div>
                </div>
              ))}
            </Group>
          )
        }
      </LoadedState>
    </div>
  )
}
