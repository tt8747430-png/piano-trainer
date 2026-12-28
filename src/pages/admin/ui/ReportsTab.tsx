import { Check } from 'lucide-react'
import { useCallback, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { Report } from '@/shared/api/admin'
import { useAdmin } from '@/shared/lib/admin'
import { Badge, Button, ConfirmDialog, Group, say, StatusMessage } from '@piano/ui'
import { createVisitMemory, useLoaded } from '@/shared/lib'
import { useChangeProblem } from '../model/use-change-problem'
import { FailureLine, LoadedState } from './LoadedState'
import { isOneOf } from '@piano/ui/lib'

const VISITS = createVisitMemory<readonly Report[]>()

const REASONS = ['not-theirs', 'offensive', 'spam', 'broken'] as const
const isReason = isOneOf<(typeof REASONS)[number]>(REASONS)

export function ReportsTab() {
  const { t } = useTranslation(['admin', 'songs'])
  const admin = useAdmin()
  const load = useCallback(() => admin.reports(), [admin])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin })
  const { problem, after } = useChangeProblem(reload)
  const [blocking, setBlocking] = useState<Report | null>(null)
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
                  className="flex flex-col gap-2 pt-3 pb-2 ps-4 pe-3 leading-natural"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="min-w-0 flex-1 font-semibold">{report.itemTitle}</span>
                    {report.hidden ? <Badge>{t('reports.hidden')}</Badge> : null}
                  </div>
                  <span className="text-sm leading-natural text-muted-foreground">
                    {t('reports.byNote', {
                      name: report.authorName,
                      note:
                        report.note.trim() ||
                        (isReason(report.reason)
                          ? t(`songs:public.reasons.${report.reason}`)
                          : report.reason),
                    })}
                  </span>
                  <div className="-ms-2 flex flex-wrap items-center gap-1">
                    <Button
                      tone="link"
                      onClick={() => void admin.hide(report.itemId, !report.hidden).then(after)}
                    >
                      {report.hidden ? t('reports.show') : t('reports.hide')}
                    </Button>
                    <Button
                      tone="link"
                      onClick={() =>
                        void admin.dismiss(report.itemId, report.reporterId).then((result) => {
                          after(result)
                          if (result.ok) say(t('reports.dismissed'))
                        })
                      }
                    >
                      {t('reports.dismiss')}
                    </Button>
                    <Button tone="destructive" onClick={() => setBlocking(report)}>
                      {t('reports.block')}
                    </Button>
                  </div>
                </div>
              ))}
            </Group>
          )
        }
      </LoadedState>
      <ConfirmDialog
        open={blocking !== null}
        onOpenChange={(open) => {
          if (!open) setBlocking(null)
        }}
        title={t('reports.blockTitle', { name: blocking?.authorName ?? '' })}
        body={t('reports.blockBody')}
        action={t('reports.block')}
        onConfirm={() => {
          if (blocking) void admin.block(blocking.authorId).then(after)
          setBlocking(null)
        }}
      />
    </div>
  )
}
