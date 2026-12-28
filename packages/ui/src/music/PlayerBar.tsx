import { useWayBack } from '../use-way-back'
import { useLayoutEffect, type ComponentProps, type ReactNode } from 'react'
import { Button } from '../Button'
import { ButtonPlaceContext } from '../button-place'
import { STATUS_BAR_HOOK } from '../lib/dom-hooks'
import { useEmbeddedPage } from '../lib/embedded-page'
import { PlayerBarFormContext, type PlayerBarForm } from './player-bar-form'
import { PlayerTitle } from './PlayerTitle'
import { PlayerTransport } from './PlayerTransport'

function LaptopBar({ label, children }: { label: string; children: ReactNode }) {
  const wayOut = useWayBack({ close: true })
  return (
    <header
      data-player-bar
      aria-label={label}
      className="@container/bar relative z-bar flex h-16 shrink-0 items-center gap-3 bg-inverse pr-4 pl-3 text-inverse-foreground"
    >
      <Button {...wayOut} />
      {children}
    </header>
  )
}

function PhoneBar({ label, children }: { label: string; children: ReactNode }) {
  const embedded = useEmbeddedPage()
  const wayBack = useWayBack()
  useLayoutEffect(() => {
    if (embedded) return
    const root = document.documentElement
    root.setAttribute(STATUS_BAR_HOOK.attribute, 'bar')
    return () => {
      root.removeAttribute(STATUS_BAR_HOOK.attribute)
    }
  }, [embedded])
  return (
    <header
      data-player-bar
      aria-label={label}
      className="relative z-bar -mt-[env(safe-area-inset-top)] shrink-0 bg-inverse px-2 pt-[env(safe-area-inset-top)] text-inverse-foreground small-phone:px-0"
    >
      <div className="flex h-16 items-center justify-between gap-1 min-[27.5rem]:justify-start min-[27.5rem]:gap-6 small-phone:gap-0">
        <Button {...wayBack} />
        {children}
      </div>
    </header>
  )
}

const PLACES = { laptop: 'player-laptop', phone: 'player-phone' } as const

const BARS = { laptop: LaptopBar, phone: PhoneBar } as const

export function PlayerBar({
  label,
  form,
  song,
  before,
  transport,
  children,
}: {
  label: string
  form: PlayerBarForm
  song?: ComponentProps<typeof PlayerTitle>
  before?: ReactNode
  transport?: ComponentProps<typeof PlayerTransport>
  children?: ReactNode
}) {
  const Bar = BARS[form]
  return (
    <PlayerBarFormContext value={form}>
      <ButtonPlaceContext value={PLACES[form]}>
        <Bar label={label}>
          {song ? <PlayerTitle {...song} /> : null}
          {before}
          {transport ? <PlayerTransport {...transport} /> : null}
          {children}
        </Bar>
      </ButtonPlaceContext>
    </PlayerBarFormContext>
  )
}
