import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { AuthProblem } from '@/shared/lib/account'
import { LiveKeyboard } from '@/features/playback'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { midi, type KeyRange } from '@/shared/lib/music'
import { AppIcon, BackButton, usePageHeading } from '@/shared/ui'
import { Problem } from '@piano/ui'

const PLAYED: KeyRange = { from: midi(48), to: midi(71) }
const KEYS_PX = 260

export function AccountScreen({
  title,
  lead,
  children,
}: {
  title: string
  lead?: string
  children: ReactNode
}) {
  const laptop = useMediaQuery(LAPTOP)
  const heading = usePageHeading<HTMLHeadingElement>(title)
  return (
    <div className="grid h-full lg:grid-cols-2">
      {laptop ? <AccountStage /> : null}
      <div className="relative overflow-y-auto overscroll-contain px-gutter">
        <div className="sticky top-6 z-10 flex h-0 lg:top-3 lg:justify-end">
          <BackButton close />
        </div>
        <div className="mx-auto flex min-h-full w-full max-w-100 flex-col justify-center gap-5 pt-20 pb-12 lg:py-16">
          <header className="flex flex-col gap-2">
            <h1
              {...heading}
              className="outline-none font-display text-4xl large-text:text-[10vw]/[1.1] tracking-title text-balance"
            >
              {title}
            </h1>
            {lead === undefined ? null : (
              <p className="text-base/[1.45] text-pretty text-muted-foreground lg:hidden">{lead}</p>
            )}
          </header>
          {children}
        </div>
      </div>
    </div>
  )
}

function AccountStage() {
  const { t } = useTranslation('account')
  return (
    <section
      aria-label={t('stage.label')}
      className="flex min-w-0 flex-col justify-between overflow-hidden bg-band text-on-band"
    >
      <div className="flex flex-1 flex-col justify-center gap-5 px-14">
        <AppIcon />
        <p className="max-w-110 font-display text-5xl/[1.12] tracking-title text-balance">
          {t('why')}
        </p>
      </div>
      <div className="flex flex-col gap-3">
        <p className="px-14 text-subhead text-on-band-soft">{t('stage.play')}</p>
        <LiveKeyboard
          range={PLAYED}
          onKeyPress={() => undefined}
          namesKeys={false}
          typable={false}
          spacePedal={false}
          height={KEYS_PX}
        />
      </div>
    </section>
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
