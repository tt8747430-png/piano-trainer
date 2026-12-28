import { Toolbar, ToolbarItem } from './Toolbar'
import { ChevronDown, Play, Square, type LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { LANDSCAPE_PHONE, useMediaQuery } from './lib/use-media-query'
import { ButtonLink } from './ButtonLink'
import { MenuSide } from './menu-side'
import { Button } from './primitives/button'

export function FloatingPieces({
  label,
  compact = false,
  children,
}: {
  label: string
  compact?: boolean
  children: ReactNode
}) {
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  return (
    <Toolbar
      label={label}
      data-slot="floating-pieces"
      className={cn(
        'not-in-bar:docked not-in-bar:rounded-control not-in-bar:p-1 not-in-bar:landscape-phone:rounded-window not-in-bar:large-text:rounded-window large-text:flex large-text:flex-wrap large-text:justify-center landscape-phone:flex landscape-phone:w-auto landscape-phone:flex-col landscape-phone:items-stretch landscape-phone:gap-1 in-bar:mx-0 in-bar:flex in-bar:w-auto in-bar:gap-2',
        compact
          ? 'mx-auto flex items-center justify-center gap-1'
          : 'pointer-events-none! grid w-full not-in-bar:sm:mx-auto not-in-bar:sm:w-auto grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-1 narrow-phone:-mx-2 narrow-phone:w-auto *:pointer-events-auto [&>:nth-child(1_of_:not([data-base-ui-focus-guard],[aria-owns]))]:justify-self-end [&>:nth-last-child(1_of_:not([data-base-ui-focus-guard],[aria-owns]))]:justify-self-start',
      )}
    >
      <MenuSide value={onSide ? 'left' : 'bottom'}>{children}</MenuSide>
    </Toolbar>
  )
}

const PIECE =
  'relative h-14 not-in-bar:bg-transparent in-bar:docked large-text:h-11 min-w-18 shrink-0 flex-col gap-px rounded-control border-0 px-3 small-phone:min-w-14 small-phone:px-2 large-text:text-[4vw] text-foreground hover:bg-muted active:bg-muted [&_svg:not([class*=size-])]:size-5.5 in-bar:h-11 in-bar:min-w-11 in-bar:flex-row in-bar:gap-2 in-bar:px-4'
const CAPTION =
  'text-xs large-text:text-[3.5vw] leading-[1.05] font-semibold whitespace-nowrap in-bar:text-subhead in-bar:@max-4xl/head:hidden'

const ROUND = 'min-w-14'
const OWN_ROW = 'large-text:order-first large-text:h-11 large-text:basis-full'

export function FloatingPiece({
  label,
  caption,
  captionFirst = false,
  unit = false,
  round = false,
  className,
  children,
  ...props
}: {
  label: string
  caption: string
  captionFirst?: boolean
  unit?: boolean
  round?: boolean
  children: ReactNode
} & Omit<ComponentProps<typeof Button>, 'children' | 'aria-label'>) {
  return (
    <Button
      variant="ghost"
      title={label}
      className={cn(PIECE, round && ROUND, captionFirst && 'in-bar:flex-row-reverse', className)}
      {...props}
    >
      <span aria-hidden className="flex h-5.5 items-center">
        {children}
      </span>
      <span aria-hidden className={cn(CAPTION, unit && 'in-bar:@max-5xl/head:hidden')}>
        {caption}
      </span>
      <span className="sr-only">{label}</span>
    </Button>
  )
}

export function FloatingPieceLink({
  label,
  caption,
  round = false,
  render,
  children,
}: {
  label: string
  caption: string
  round?: boolean
  render: ReactElement
  children: ReactNode
}) {
  return (
    <ButtonLink variant="ghost" title={label} className={cn(PIECE, round && ROUND)} render={render}>
      <span aria-hidden className="flex h-5.5 items-center">
        {children}
      </span>
      <span aria-hidden className={CAPTION}>
        {caption}
      </span>
      <span className="sr-only">{label}</span>
    </ButtonLink>
  )
}

export function FloatingPlayPiece({
  label,
  stopLabel,
  icon: Icon = Play,
  playing,
  disabled = false,
  onClick,
}: {
  label: string
  stopLabel?: string | undefined
  icon?: LucideIcon | undefined
  playing: boolean
  disabled?: boolean
  onClick: () => void
}) {
  const { t } = useTranslation('common')
  return (
    <ToolbarItem>
      <button
        type="button"
        aria-pressed={playing}
        disabled={disabled}
        onClick={onClick}
        className={cn(
          OWN_ROW,
          'bg-primary flex h-14 min-w-44 small-phone:min-w-30 shrink-0 items-center justify-center gap-2 rounded-control border-0 px-6 small-phone:px-4 text-lg small-phone:text-base large-text:text-[5.5vw] font-bold whitespace-nowrap text-primary-foreground active:scale-96 disabled:opacity-50 in-bar:h-11 in-bar:min-w-0 in-bar:px-5 in-bar:text-base in-bar:active:scale-100',
        )}
      >
        {playing ? (
          <Square aria-hidden className="size-4.5 fill-current" />
        ) : (
          <Icon aria-hidden className="size-4.5 fill-current" />
        )}
        <span>{playing ? (stopLabel ?? t('stop')) : label}</span>
      </button>
    </ToolbarItem>
  )
}

export function FloatingPlayLink({ label, render }: { label: string; render: ReactElement }) {
  return (
    <ButtonLink
      variant="ghost"
      render={render}
      className={cn(
        OWN_ROW,
        'bg-primary flex h-14 min-w-44 small-phone:min-w-30 shrink-0 gap-2 border-0 px-6 small-phone:px-4 text-lg small-phone:text-base large-text:text-[5.5vw] text-primary-foreground hover:bg-transparent active:scale-96 in-bar:h-11 in-bar:min-w-0 in-bar:px-5 in-bar:text-base in-bar:active:scale-100',
      )}
    >
      <Play aria-hidden className="size-4.5 fill-current" />
      <span>{label}</span>
    </ButtonLink>
  )
}

export function FloatingPlaySplit({
  label,
  playing,
  onPlay,
  menuLabel,
  menu,
}: {
  label: string
  playing: boolean
  onPlay: () => void
  menuLabel: string
  menu: (trigger: ReactElement) => ReactNode
}) {
  const { t } = useTranslation('common')
  const name = playing ? t('stop') : label
  return (
    <div
      role="group"
      data-slot="play-split"
      aria-label={label}
      className={cn(
        OWN_ROW,
        'bg-primary flex h-14 min-w-44 small-phone:min-w-0 shrink-0 items-center rounded-control text-primary-foreground in-bar:h-11 in-bar:min-w-0',
      )}
    >
      <ToolbarItem>
        <button
          type="button"
          aria-pressed={playing}
          onClick={onPlay}
          className="flex h-14 large-text:h-11 min-w-0 flex-1 items-center gap-2 rounded-l-pill ps-4 pe-2 text-lg small-phone:text-base large-text:justify-center large-text:text-[7vw] font-bold whitespace-nowrap in-bar:h-11 in-bar:text-base"
        >
          {playing ? (
            <Square aria-hidden className="size-4.5 shrink-0 fill-current narrow-phone:hidden" />
          ) : (
            <Play aria-hidden className="size-4.5 shrink-0 fill-current narrow-phone:hidden" />
          )}
          <span>{name}</span>
        </button>
      </ToolbarItem>
      <span aria-hidden className="h-6.5 w-px shrink-0 bg-current opacity-20" />
      {menu(
        <button
          type="button"
          aria-label={menuLabel}
          title={menuLabel}
          className="flex h-14 large-text:h-11 w-11 shrink-0 items-center justify-center rounded-r-pill in-bar:h-11"
        >
          <ChevronDown aria-hidden className="size-5" />
        </button>,
      )}
    </div>
  )
}
