import { Check } from 'lucide-react'
import { unbroken, SLOT_HOOK } from '@piano/ui/lib'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ProgressBar } from '@piano/ui'
import { type Progress } from '@/features/progress'

export function CourseAbout({
  cover,
  title,
  summary,
  facts,
  progress,
  action,
}: {
  cover: ReactNode
  title: string
  summary: string
  facts: readonly string[]
  progress: Progress
  action: ReactNode
}) {
  const { t } = useTranslation('learn')
  const complete = progress.total > 0 && progress.done >= progress.total
  return (
    <>
      <div className="mb-2">{cover}</div>
      <p {...SLOT_HOOK.on('printed-title')} aria-hidden className="subject-title">
        {unbroken(title)}
      </p>
      {summary ? (
        <p className="max-w-[65ch] text-base/normal text-pretty text-muted-foreground">
          {unbroken(summary)}
        </p>
      ) : null}
      <p className="text-sm text-muted-foreground">{unbroken(facts.join(' · '))}</p>
      {complete ? (
        <p className="mt-4 flex items-center gap-2 font-semibold text-success">
          <Check aria-hidden className="size-5" strokeWidth={3} />
          {t('course.done')}
        </p>
      ) : progress.total > 0 ? (
        <div className="mt-4 flex flex-col gap-2">
          <p className="text-sm text-muted-foreground tabular-nums">
            {t('progress', { learned: progress.done, total: progress.total })}
          </p>
          <ProgressBar done={progress.done} total={progress.total} />
        </div>
      ) : null}
      {action ? <div className="mt-4 flex">{action}</div> : null}
    </>
  )
}
