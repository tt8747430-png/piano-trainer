import { ChevronDown, Play, Square, type LucideIcon } from 'lucide-react'
import { use, type ComponentProps, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { useTranslation } from 'react-i18next'
import { ActionBarContext, ActionBarPlaceContext, type ActionBarPlace } from './action-bar-context'
import { ActionMenu, type MenuItem } from './ActionMenu'
import { ButtonPlaceContext } from './button-place'
import { ButtonLink } from './ButtonLink'
import { useDisabledReason } from './disabled-reason'
import { filled } from './filled'
import { cn } from './lib/cn'
import { useEmbeddedPage } from './lib/embedded-page'
import { LANDSCAPE_PHONE, LAPTOP, useMediaQuery } from './lib/use-media-query'
import { MenuSide } from './menu-side'
import { Button } from './primitives/button'
import { Toolbar, ToolbarItem } from './Toolbar'

const BAR: Record<ActionBarPlace, string> = {
  header: 'flex items-center gap-2',
  foot: 'mx-auto flex w-full max-w-2xl items-stretch gap-1',
  side: 'flex w-22 min-h-0 flex-col gap-1',
}

const MENU_SIDE = { header: 'bottom', foot: 'top', side: 'left' } as const

export function ActionBar({
  label,
  purpose = 'page',
  children,
}: {
  label: string
  purpose?: 'page' | 'selection'
  children: ReactNode
}) {
  const { foot, header } = use(ActionBarContext)
  const laptop = useMediaQuery(LAPTOP)
  const onSide = useMediaQuery(LANDSCAPE_PHONE)
  const embedded = useEmbeddedPage()
  const inHeader = laptop && purpose === 'page' && (header !== null || embedded)
  const slot = inHeader ? header : foot
  const place = inHeader ? 'header' : onSide && !embedded ? 'side' : 'foot'
  const bar = (
    <ActionBarPlaceContext value={place}>
      <ButtonPlaceContext value={place}>
        <MenuSide value={MENU_SIDE[place]}>
          <Toolbar
            label={label}
            vertical={place === 'side'}
            data-slot="action-bar"
            {...(purpose === 'selection' ? { 'data-takes-tab-bar': '' } : {})}
            className={BAR[place]}
          >
            {children}
          </Toolbar>
        </MenuSide>
      </ButtonPlaceContext>
    </ActionBarPlaceContext>
  )
  if (embedded) return bar
  return slot ? createPortal(bar, slot) : null
}

const STACKED =
  'h-14 min-w-0 flex-col gap-1 px-1 text-xs font-medium large-text:text-[3.5vw] [&_svg:not([class*=size-])]:size-5.5'

const PLAIN: Record<ActionBarPlace, string> = {
  header: 'px-4 [&_svg:not([class*=size-])]:size-5',
  foot: cn(STACKED, 'flex-1'),
  side: cn(STACKED, 'h-auto min-h-11 max-h-14 w-full flex-1'),
}

const MAIN: Record<ActionBarPlace, string> = {
  header: '',
  foot: 'h-14 min-w-0 flex-2 gap-2 px-3 text-lg large-text:text-[5vw]',
  side: 'min-h-14 w-full shrink-0 flex-col gap-1 px-1 text-xs whitespace-normal',
}

type ActionBarButtonProps = {
  label: string
  caption?: string
  icon?: LucideIcon | undefined
  picture?: ReactNode
  emphasis?: 'plain' | 'main'
} & (
  | { render: ReactElement; onClick?: () => void }
  | ({
      render?: undefined
      destructive?: boolean
      pressed?: boolean
      reason?: string | undefined
    } & Omit<
      ComponentProps<typeof Button>,
      'children' | 'className' | 'render' | 'size' | 'variant' | 'aria-label' | 'aria-pressed'
    >)
)

export function ActionBarButton(button: ActionBarButtonProps) {
  const { label, caption = label, icon: Icon, picture, emphasis = 'plain', ...rest } = button
  const place = use(ActionBarPlaceContext)
  const main = emphasis === 'main'
  const face = (
    <>
      {Icon ? <Icon aria-hidden className={filled(Icon)} /> : null}
      {picture === undefined ? null : (
        <span
          aria-hidden
          className={cn(
            'flex h-6 items-center text-lg leading-none font-semibold tabular-nums',
            place === 'header' && 'order-last',
          )}
        >
          {picture}
        </span>
      )}
      <span
        className={cn(
          'max-w-full truncate',
          place === 'header' && !main && 'text-sm @max-4xl/head:sr-only',
        )}
      >
        {caption}
      </span>
    </>
  )
  const look = {
    variant: main ? 'default' : place === 'header' ? 'bar' : 'ghost',
    title: label,
    ...(caption === label ? {} : { 'aria-label': label }),
  } as const
  const className = main ? MAIN[place] : PLAIN[place]
  if (rest.render !== undefined)
    return (
      <ButtonLink {...look} className={className} render={rest.render} onClick={rest.onClick}>
        {face}
      </ButtonLink>
    )
  return (
    <PressedButton {...rest} {...look} className={className}>
      {face}
    </PressedButton>
  )
}

function PressedButton({
  destructive = false,
  pressed,
  reason,
  disabled = false,
  className,
  children,
  ...props
}: {
  destructive?: boolean
  pressed?: boolean
  reason?: string | undefined
  className: string
} & Omit<ComponentProps<typeof Button>, 'className'>) {
  const why = useDisabledReason(disabled, reason)
  return (
    <Button
      {...props}
      {...why.props}
      {...(pressed === undefined ? {} : { 'aria-pressed': pressed })}
      disabled={disabled}
      className={cn(
        className,
        destructive && 'text-destructive-text hover:bg-destructive-soft active:bg-destructive-soft',
        pressed === true &&
          'bg-chosen text-chosen-foreground hover:bg-chosen active:bg-chosen-edge/40',
      )}
    >
      {children}
      {why.note}
    </Button>
  )
}

const PLAY =
  'pressable flex cursor-pointer items-center justify-center gap-2 rounded-control bg-play font-semibold whitespace-nowrap text-play-foreground select-none [--lip:var(--play-lip)] hover:bg-play-hover disabled:pointer-events-none disabled:opacity-40'

const PLAY_SIZE: Record<ActionBarPlace, string> = {
  header: 'h-11 px-4 text-base',
  foot: 'h-14 min-w-0 flex-1 px-3 text-lg large-text:text-[5vw]',
  side: 'min-h-14 min-w-0 flex-1 flex-col gap-1 px-1 text-xs',
}

export function ActionBarPlay({
  label,
  ...play
}: { label: string } & (
  | { render: ReactElement }
  | {
      render?: undefined
      playing: boolean
      onPlay: () => void
      stopLabel?: string | undefined
      icon?: LucideIcon | undefined
      disabled?: boolean
      menu?: { readonly label: string; readonly actions: readonly MenuItem[] } | undefined
    }
)) {
  const { t } = useTranslation('common')
  const place = use(ActionBarPlaceContext)
  const width = place === 'foot' ? 'flex-2' : place === 'side' ? 'w-full shrink-0' : ''
  if (play.render !== undefined)
    return (
      <ButtonLink
        variant="link"
        className={cn(PLAY, 'no-underline hover:no-underline', PLAY_SIZE[place], width)}
        render={play.render}
      >
        <Play aria-hidden className="size-5 fill-current" />
        <span className="truncate">{label}</span>
      </ButtonLink>
    )
  const { playing, onPlay, stopLabel, icon: Icon = Play, disabled = false, menu } = play
  const button = (
    <ToolbarItem>
      <button
        type="button"
        aria-pressed={playing}
        disabled={disabled}
        onClick={onPlay}
        className={cn(PLAY, PLAY_SIZE[place], menu ? 'rounded-r-none' : width)}
      >
        {playing ? (
          <Square aria-hidden className="size-5 shrink-0 fill-current" />
        ) : (
          <Icon aria-hidden className={cn('size-5 shrink-0', filled(Icon))} />
        )}
        <span className="truncate">{playing ? (stopLabel ?? t('stop')) : label}</span>
      </button>
    </ToolbarItem>
  )
  if (!menu) return button
  return (
    <div role="group" aria-label={label} className={cn('flex min-w-0', width)}>
      {button}
      <ActionMenu
        label={menu.label}
        align="end"
        actions={menu.actions}
        button={
          <button
            type="button"
            aria-label={menu.label}
            title={menu.label}
            disabled={disabled}
            className={cn(
              PLAY,
              'shrink-0 rounded-l-none border-s border-play-foreground/20',
              place === 'side' ? 'w-8' : 'w-11',
              place === 'header' ? 'h-11' : 'min-h-14',
            )}
          >
            <ChevronDown aria-hidden className="size-5" />
          </button>
        }
      />
    </div>
  )
}
