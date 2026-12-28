import { ArrowLeft, Menu, Repeat, Volume2 } from 'lucide-react'
import { type ComponentProps, type ReactNode, useLayoutEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { useEmbeddedPage } from '../lib/embedded-page'
import { useUp } from '../lib/up'
import { GoToStartGlyph, PlayGlyph } from './Band'
import { Toolbar, ToolbarItem } from '../Toolbar'
import { STATUS_BAR_HOOK } from '../dom-hooks'

const ROUND =
  'relative grid h-11 w-11 min-w-6 shrink cursor-pointer place-items-center rounded-control text-foreground transition-colors duration-quick hover:duration-0 ease-out disabled:cursor-default disabled:opacity-50 data-on:text-loop'

export function PhoneBand({ label, children }: { label: string; children: ReactNode }) {
  const { t } = useTranslation('common')
  const up = useUp()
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
      data-band
      aria-label={label}
      className="relative z-20 -mt-[env(safe-area-inset-top)] shrink-0 bg-card pt-[env(safe-area-inset-top)] bg-[linear-gradient(var(--color-border),var(--color-border))] bg-[length:calc(100%-16px)_1px] bg-[position:8px_100%] bg-no-repeat px-2 small-phone:px-0 text-foreground"
    >
      <div className="flex h-16 items-center justify-between gap-1 small-phone:gap-0 min-[27.5rem]:justify-start min-[27.5rem]:gap-6 min-[27.5rem]:[&>[data-band-end]]:ms-auto">
        <button
          type="button"
          aria-label={t('back')}
          title={t('back')}
          onClick={up}
          className={ROUND}
        >
          <ArrowLeft aria-hidden className="size-6" strokeWidth={2} />
        </button>
        {children}
      </div>
    </header>
  )
}

export function PhoneBandButton({
  label,
  on,
  end = false,
  className,
  children,
  ...props
}: { label: string; on?: boolean; end?: boolean; children: ReactNode } & Omit<
  ComponentProps<'button'>,
  'aria-label' | 'children'
>) {
  return (
    <ToolbarItem>
      <button
        type="button"
        aria-label={label}
        title={label}
        data-on={on ? '' : undefined}
        data-band-end={end ? '' : undefined}
        {...props}
        className={cn(ROUND, className)}
      >
        {children}
      </button>
    </ToolbarItem>
  )
}

export function PhoneMenuButton({
  open,
  ...props
}: { open: boolean } & Omit<ComponentProps<'button'>, 'aria-label' | 'children'>) {
  const { t } = useTranslation('common')
  return (
    <PhoneBandButton
      label={t('menu')}
      on={open}
      aria-haspopup="dialog"
      aria-expanded={open}
      {...props}
    >
      <Menu aria-hidden className="size-6" strokeWidth={2} />
    </PhoneBandButton>
  )
}

export function PhoneTransport({
  playing,
  resumes = false,
  playLabel,
  canPlay = true,
  onStart,
  onPlay,
  loop,
  loopLabel,
  onLoop,
  optionsOpen,
  onOptions,
}: {
  playing: boolean
  resumes?: boolean
  playLabel: string
  canPlay?: boolean
  onStart(): void
  onPlay(): void
  loop: boolean
  loopLabel: string
  onLoop(): void
  optionsOpen: boolean
  onOptions(): void
}) {
  const { t } = useTranslation('common')
  return (
    <Toolbar
      label={t('transport')}
      className="flex h-11.5 min-w-0 items-center rounded-control px-px line-in"
    >
      <PhoneBandButton label={t('goToStart')} disabled={!canPlay} onClick={onStart}>
        <GoToStartGlyph className="size-5.5" />
      </PhoneBandButton>
      <PhoneBandButton label={playLabel} disabled={!canPlay} onClick={onPlay}>
        <PlayGlyph playing={playing} resumes={resumes} className="size-6" />
      </PhoneBandButton>
      <PhoneBandButton
        label={loopLabel}
        on={loop}
        aria-pressed={loop}
        disabled={!canPlay}
        onClick={onLoop}
      >
        <Repeat aria-hidden className="size-5.5" strokeWidth={2} />
      </PhoneBandButton>
      <PhoneBandButton
        label={t('playbackOptions')}
        on={optionsOpen}
        aria-haspopup="dialog"
        aria-expanded={optionsOpen}
        onClick={onOptions}
      >
        <Volume2 aria-hidden className="size-5.5" strokeWidth={2} />
      </PhoneBandButton>
    </Toolbar>
  )
}
