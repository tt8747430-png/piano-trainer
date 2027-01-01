import { useLocale } from '@piano/ui/lib'
import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import { useAdmin } from '@/shared/lib/admin'
import { feedbackOf } from '../model/group-errors'
import { NEWEST_KEPT } from '@/shared/api/admin'
import { createVisitMemory, daySaid, useLoaded, useNow } from '@/shared/lib'
import { ADMIN_PICTURES } from '@/widgets/settings-screen'
import { LoadedState } from './LoadedState'
import { Group, StatusMessage } from '@piano/ui'

const VISITS = createVisitMemory<ReturnType<typeof feedbackOf>>()

export function FeedbackTab() {
  const { t } = useTranslation('admin')
  const locale = useLocale()
  const now = useNow()
  const admin = useAdmin()
  const load = useCallback(async () => {
    const result = await admin.feedback()
    return result.ok ? { ok: true as const, value: feedbackOf(result.value) } : result
  }, [admin])
  const { loaded, reload } = useLoaded(load, { memory: VISITS, source: admin })
  return (
    <LoadedState loaded={loaded} reload={reload}>
      {(feedback) =>
        feedback.length === 0 ? (
          <StatusMessage icon={ADMIN_PICTURES.feedback.icon} title={t('feedback.none')} />
        ) : (
          <section className="flex flex-col gap-2">
            <Group>
              {feedback.map((each) => (
                <div
                  key={`${each.at} ${each.text}`}
                  className="flex min-w-0 flex-col gap-1 px-4 py-3 leading-tight"
                >
                  <span className="text-sm text-muted-foreground">
                    {daySaid(each.at, locale, now)}
                  </span>
                  <p className="wrap-break-word whitespace-pre-line">{each.text}</p>
                </div>
              ))}
            </Group>
            <p className="mx-1 text-sm text-muted-foreground">
              {t('feedback.footnote')}
              {feedback.length < NEWEST_KEPT ? '' : ` ${t('newestOnly', { count: NEWEST_KEPT })}`}
            </p>
          </section>
        )
      }
    </LoadedState>
  )
}
