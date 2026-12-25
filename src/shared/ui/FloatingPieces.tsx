import { Toolbar, ToolbarItem } from './Toolbar'
import { ChevronDown, Play, Square, type LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { ButtonLink } from './ButtonLink'
import { Button } from './primitives/button'

export function FloatingPieces({
  label,
  tool = false,
  children,
}: {
  label: string
  tool?: boolean
  children: ReactNode
}) {
  return (
    <Toolbar
      label={label}
      data-slot="floating-pieces"
      className={cn(
        'landscape-phone:flex landscape-phone:w-auto landscape-phone:flex-col landscape-phone:items-stretch landscape-phone:gap-3 landscape-phone:[&>span:empty]:hidden',
        tool
          ? 'mx-auto flex items-center justify-center gap-3 small-phone:gap-1.5 lg:-mb-2'
          : 'pointer-events-none! grid w-full lg:-mb-2 grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)] items-center gap-2 small-phone:gap-1.5 narrow-phone:-mx-2 narrow-phone:w-auto *:pointer-events-auto [&>:nth-child(1_of_:not([data-base-ui-focus-guard],[aria-owns]))]:justify-self-end [&>:nth-last-child(1_of_:not([data-base-ui-focus-guard],[aria-owns]))]:justify-self-start',
      )}
    >
      {children}
    </Toolbar>
  )
}

const PIECE =
  'glass relative h-14 min-w-18 shrink-0 flex-col gap-px rounded-pill border-0 px-3 small-phone:min-w-14 small-phone:px-2 large-text:text-[4vw] text-foreground hover:bg-glass active:scale-96 [&_svg:not([class*=size-])]:size-5.5'
const CAPTION = 'text-xs large-text:text-[3.5vw] leading-[1.05] font-semibold whitespace-nowrap'

const ROUND = 'min-w-14'

export function FloatingPiece({
  label,
  caption,
  round = false,
  className,
  children,
  ...props
}: {
  label: string
  caption?: string
  round?: boolean
  children: ReactNode
} & Omit<ComponentProps<typeof Button>, 'children' | 'aria-label'>) {
  return (
    <Button
      variant="ghost"
      title={label}
      className={cn(PIECE, round && ROUND, className)}
      {...props}
    >
      <span aria-hidden className="flex h-5.5 items-center">
        {children}
      </span>
      {caption ? (
        <span aria-hidden className={CAPTION}>
          {caption}
        </span>
      ) : null}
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
        className="glass-honey flex h-14 min-w-44 small-phone:min-w-30 shrink-0 items-center justify-center gap-2 rounded-pill border-0 px-6 small-phone:px-4 text-lg small-phone:text-base large-text:text-[5.5vw] font-bold whitespace-nowrap text-primary-foreground active:scale-96 disabled:opacity-50"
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
      className="glass-honey flex h-14 min-w-44 small-phone:min-w-30 shrink-0 gap-2 border-0 px-6 small-phone:px-4 text-lg small-phone:text-base large-text:text-[5.5vw] text-primary-foreground hover:bg-transparent active:scale-96"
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
      aria-label={label}
      className="glass-honey flex h-14 min-w-44 small-phone:min-w-0 shrink-0 items-center rounded-pill text-primary-foreground"
    >
      <ToolbarItem>
        <button
          type="button"
          aria-pressed={playing}
          onClick={onPlay}
          className="flex h-14 min-w-0 flex-1 items-center gap-2 rounded-l-pill ps-4 pe-2 text-lg small-phone:text-base large-text:text-[5.5vw] font-bold whitespace-nowrap"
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
          className="flex h-14 w-11 shrink-0 items-center justify-center rounded-r-pill"
        >
          <ChevronDown aria-hidden className="size-5" />
        </button>,
      )}
    </div>
  )
}
