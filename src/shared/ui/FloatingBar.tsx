import { Toolbar } from './Toolbar'
import type { useRender } from '@base-ui/react/use-render'
import { Play, Square, type LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@/shared/lib'
import { ButtonLink } from './ButtonLink'
import { Button } from './primitives/button'

const ORIENTATION = {
  along: 'mx-auto flex-row w-full max-w-[35rem] h-17 px-2',
  column: 'flex-col py-2 px-2',
  aside:
    'mx-auto flex-row w-full max-w-[35rem] h-17 px-2 aside:mx-0 aside:h-auto aside:w-auto aside:flex-col aside:py-2',
  'landscape-phone':
    'mx-auto flex-row w-full max-w-[35rem] h-17 px-2 landscape-phone:mx-0 landscape-phone:h-auto landscape-phone:w-auto landscape-phone:flex-col landscape-phone:py-2',
} as const satisfies Record<string, string>

type Orientation = keyof typeof ORIENTATION

export function FloatingBar({
  label,
  orientation = 'along',
  docked = false,
  className,
  children,
}: {
  label: string
  orientation?: Orientation
  docked?: boolean
  className?: string
  children?: ReactNode
}) {
  return (
    <Toolbar
      label={label}
      vertical={orientation === 'column'}
      className={cn(
        'flex items-center gap-2',
        docked
          ? 'w-full justify-between'
          : 'glass rounded-pill [&:has(>[data-play-named])>[data-named]]:flex-none',
        ORIENTATION[orientation],
        className,
      )}
    >
      {children}
    </Toolbar>
  )
}

const BAR_BUTTON =
  'size-12 shrink-0 rounded-pill transition-[scale,background-color] duration-150 ease-out active:scale-96'
const WITH_NAME =
  'h-[3.125rem] w-auto min-w-0 flex-1 gap-2 bg-muted px-5 text-base font-bold whitespace-nowrap hover:brightness-95 [&_svg:not([class*=size-])]:size-[1.125rem]'
const WITH_CAPTION =
  'w-auto min-w-12 flex-col gap-0.5 px-2 max-sm:px-1 small-phone:min-w-11 text-xs/[normal] font-semibold [&_svg]:size-5'
const BAR_PLAY =
  'order-last size-13 shrink-0 rounded-pill hover:brightness-95 [&_svg:not([class*=size-])]:size-5.5 [&_svg]:fill-current transition-[scale,filter] duration-150 ease-out active:scale-96'
const PLAY_NAMED =
  'h-[3.125rem] w-auto min-w-0 flex-1 gap-2 px-5 text-base font-bold whitespace-nowrap [&_svg:not([class*=size-])]:size-[1.125rem]'

export function FloatingBarButton({
  label,
  title,
  render,
  named = false,
  caption,
  captionWide,
  className,
  children,
  ...props
}: {
  label: string
  title?: string
  named?: boolean
  caption?: string | undefined
  captionWide?: string | undefined
  render?: useRender.RenderProp
  children: ReactNode
} & Omit<
  ComponentProps<typeof Button>,
  'children' | 'size' | 'variant' | 'aria-label' | 'render'
>) {
  if (render)
    return (
      <ButtonLink
        variant="ghost"
        size="icon"
        aria-label={named ? undefined : label}
        title={title ?? label}
        className={cn(BAR_BUTTON, named && WITH_NAME, className)}
        data-named={named || undefined}
        render={render}
      >
        {children}
        {named ? label : null}
      </ButtonLink>
    )
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={named ? undefined : label}
      title={title ?? label}
      className={cn(BAR_BUTTON, named && WITH_NAME, caption && WITH_CAPTION, className)}
      data-named={named || undefined}
      {...props}
    >
      {children}
      {named ? label : null}
      {caption ? (
        <span aria-hidden className={captionWide ? 'lg:hidden' : undefined}>
          {caption}
        </span>
      ) : null}
      {caption && captionWide ? (
        <span aria-hidden className="max-lg:hidden">
          {captionWide}
        </span>
      ) : null}
    </Button>
  )
}

export function FloatingBarPlay({
  label,
  title,
  playing,
  icon = Play,
  stopLabel,
  named = false,
  disabled = false,
  render,
  className,
  onClick,
}: {
  label: string
  title?: string
  playing: boolean
  render?: useRender.RenderProp
  icon?: LucideIcon
  stopLabel?: string | undefined
  named?: boolean
  className?: string
  disabled?: boolean
  onClick?: () => void
}) {
  const { t } = useTranslation('common')
  const name = playing ? (stopLabel ?? t('stop')) : label
  const Icon = playing ? Square : icon
  if (render)
    return (
      <ButtonLink
        size="icon"
        aria-label={named ? undefined : name}
        title={title ?? name}
        render={render}
        data-play-named={named || undefined}
        className={cn(BAR_PLAY, named && PLAY_NAMED, className)}
      >
        <Icon aria-hidden />
        {named ? name : null}
      </ButtonLink>
    )
  return (
    <Button
      size="icon"
      aria-label={named ? undefined : name}
      title={title ?? name}
      aria-pressed={playing}
      disabled={disabled}
      onClick={onClick}
      data-play-named={named || undefined}
      className={cn(BAR_PLAY, named && PLAY_NAMED, className)}
    >
      <Icon aria-hidden />
      {named ? name : null}
    </Button>
  )
}

export function FloatingBarValue({
  label,
  value,
  spoken,
  onClick,
}: {
  label: string
  value: string
  spoken?: string
  onClick(): void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${label}: ${spoken ?? value}`}
      title={label}
      className="flex h-13 min-w-14 flex-1 flex-col items-center justify-center rounded-card transition-colors duration-150 hover:duration-0 ease-out hover:bg-muted"
    >
      <span className="text-xs leading-tight text-muted-foreground">{label}</span>
      <span className="max-w-full truncate text-base leading-tight font-bold whitespace-nowrap tabular-nums">
        {value}
      </span>
    </button>
  )
}
