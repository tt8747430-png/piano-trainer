import { ArrowLeft, X } from 'lucide-react'
import { useLayoutEffect, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { STATUS_BAR_HOOK } from '../dom-hooks'
import { useEmbeddedPage } from '../lib/embedded-page'
import { useUp } from '../lib/up'
import { PlayerBarFormContext, type PlayerBarForm } from './player-bar-form'
import { PlayerBarButton } from './PlayerBarButton'

function LaptopBar({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useTranslation('common')
  return (
    <header
      data-player-bar
      aria-label={label}
      className="@container/bar relative z-20 flex h-16 shrink-0 items-center gap-3 bg-inverse pr-4 pl-3 text-inverse-foreground"
    >
      <PlayerBarButton icon={X} label={t('close')} onClick={useUp()} />
      {children}
    </header>
  )
}

function PhoneBar({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useTranslation('common')
  const embedded = useEmbeddedPage()
  useLayoutEffect(() => {
    if (embedded) return
    const root = document.documentElement
    root.setAttribute(STATUS_BAR_HOOK.attribute, 'card')
    return () => {
      root.removeAttribute(STATUS_BAR_HOOK.attribute)
    }
  }, [embedded])
  return (
    <header
      data-player-bar
      aria-label={label}
      className="relative z-20 -mt-[env(safe-area-inset-top)] shrink-0 bg-card px-2 pt-[env(safe-area-inset-top)] text-foreground line-b small-phone:px-0"
    >
      <div className="flex h-16 items-center justify-between gap-1 min-[27.5rem]:justify-start min-[27.5rem]:gap-6 small-phone:gap-0">
        <PlayerBarButton icon={ArrowLeft} label={t('back')} onClick={useUp()} />
        {children}
      </div>
    </header>
  )
}

const BARS = { laptop: LaptopBar, phone: PhoneBar } as const

export function PlayerBar({
  label,
  form,
  children,
}: {
  label: string
  form: PlayerBarForm
  children: ReactNode
}) {
  const Bar = BARS[form]
  return (
    <PlayerBarFormContext value={form}>
      <Bar label={label}>{children}</Bar>
    </PlayerBarFormContext>
  )
}
