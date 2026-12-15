import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AuthProblem } from '@/shared/lib/account'
import { BackButton, Problem, ScreenHeader } from '@/shared/ui'

export function AccountScreen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col">
      <ScreenHeader title={title} back={<BackButton close />} />
      <div className="mx-auto flex w-full max-w-110 flex-col gap-4 pt-2 pb-12 lg:pt-8">
        {children}
      </div>
    </div>
  )
}

export function AccountHead() {
  const { t } = useTranslation('account')
  return (
    <div className="flex flex-col items-center gap-3 py-2 text-center">
      <span
        aria-hidden
        className="grid size-16 place-items-center rounded-menu bg-(--p-ink) font-display text-4xl text-(--p-honey)"
      >
        𝄞
      </span>
      <p className="max-w-80 text-base/[1.45] text-balance text-muted-foreground">{t('why')}</p>
    </div>
  )
}

export const ACCOUNT_LINK =
  'inline-flex min-h-11 items-center px-1 text-subhead font-semibold text-link hover:underline'

export function ProblemLine({ problem }: { problem: AuthProblem | null }) {
  const { t } = useTranslation('account')
  return (
    <Problem className="empty:hidden">{problem === null ? '' : t(`problem.${problem}`)}</Problem>
  )
}

export function OfflineLine({ online }: { online: boolean }) {
  const { t } = useTranslation('account')
  return online ? null : (
    <p role="status" className="rounded-control bg-muted px-4 py-3 text-sm">
      {t('offline')}
    </p>
  )
}
