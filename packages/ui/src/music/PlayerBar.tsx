import { useWayBack } from '../use-way-back'
import type { ComponentProps, ReactNode } from 'react'
import { Button } from '../Button'
import { ButtonPlaceContext } from '../button-place'
import { cn } from '../lib/cn'
import { useEmbeddedPage } from '../lib/embedded-page'
import { useStatusBar } from '../lib/use-status-bar'
import { PlayerBarFormContext, type PlayerBarForm } from './player-bar-form'
import { PlayerTitle } from './PlayerTitle'
import { PlayerTransport } from './PlayerTransport'

interface BarProps {
  label: string
  onLeave: (() => void) | undefined
  song: ComponentProps<typeof PlayerTitle> | undefined
  before: ReactNode
  transport: ComponentProps<typeof PlayerTransport> | undefined
  tools: ReactNode
  children: ReactNode
}

function LaptopBar({ label, onLeave, song, before, transport, children }: Omit<BarProps, 'tools'>) {
  const wayOut = useWayBack({ close: true, onClick: onLeave })
  return (
    <header
      data-player-bar
      aria-label={label}
      className="@container/bar relative z-bar flex h-16 shrink-0 items-center gap-3 bg-inverse pr-4 pl-3 text-inverse-foreground"
    >
      <Button {...wayOut} />
      {song ? <PlayerTitle {...song} /> : null}
      {before}
      {transport ? <PlayerTransport {...transport} /> : null}
      {children}
    </header>
  )
}

const SIDE = 'flex min-w-0 items-center min-[27.5rem]:gap-1'
const AROUND_THE_MIDDLE = 'flex-auto min-[27.5rem]:basis-0'

function PhoneBar({ label, onLeave, song, before, transport, tools, children }: BarProps) {
  const side = cn(SIDE, tools ? 'shrink-0' : AROUND_THE_MIDDLE)
  const embedded = useEmbeddedPage()
  const wayBack = useWayBack({ onClick: onLeave })
  useStatusBar(embedded ? null : 'bar')
  return (
    <div className="h-[calc(4rem+env(safe-area-inset-top))] shrink-0">
      <header
        data-player-bar
        aria-label={label}
        className={cn(
          '@container/bar z-bar bg-inverse px-2 pt-[env(safe-area-inset-top)] text-inverse-foreground small-phone:px-0',
          embedded ? 'relative' : 'fixed inset-x-0 top-0',
        )}
      >
        <div className="flex h-16 items-center gap-2 small-phone:gap-1">
          <div className={side}>
            <Button {...wayBack} />
            {song ? <PlayerTitle {...song} /> : null}
            {before}
          </div>
          {transport ? <PlayerTransport {...transport} options={null} /> : null}
          {tools ? <div className="min-w-0 flex-1">{tools}</div> : null}
          <div className={cn(side, 'justify-end')}>
            {transport?.options}
            {children}
          </div>
        </div>
      </header>
    </div>
  )
}

const PLACES = { laptop: 'player-laptop', phone: 'player-phone' } as const

const BARS = { laptop: LaptopBar, phone: PhoneBar } as const

export function PlayerBar({
  form,
  onLeave,
  song,
  before,
  transport,
  tools,
  children,
  label,
}: Partial<BarProps> & { label: string; form: PlayerBarForm }) {
  const Bar = BARS[form]
  return (
    <PlayerBarFormContext value={form}>
      <ButtonPlaceContext value={PLACES[form]}>
        <Bar {...{ label, onLeave, song, before, transport, tools }}>{children}</Bar>
      </ButtonPlaceContext>
    </PlayerBarFormContext>
  )
}
