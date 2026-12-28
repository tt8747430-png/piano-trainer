import { ChevronDown, Pause, Play, Square, type LucideIcon } from 'lucide-react'
import { use, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, type MenuItem } from './ActionMenu'
import { ButtonBase } from './ButtonBase'
import { inPageToolbar, inPlayerBar, type ButtonSize } from './button-look'
import { ButtonPlaceContext, type ButtonPlace } from './button-place'
import { cn } from './lib/cn'
import { PLAY_LOOK } from './play-look'

const QUIET_LOOK =
  'bg-tint-yellow text-play-sign hover:bg-play hover:text-play-foreground active:bg-play active:text-play-foreground'

const TILE = 'relative h-auto min-h-11 min-w-0 flex-col gap-0 px-4 py-2 whitespace-normal'

const PAIR: Partial<Record<ButtonPlace, string>> = {
  header: 'shrink-0',
  foot: 'flex-[2_1_auto]',
  side: 'w-full shrink-0',
}

interface PlayMenu {
  readonly label: string
  readonly actions: readonly MenuItem[]
}

type PlayButtonProps = {
  label: string
  labelled?: boolean
  icon?: LucideIcon
  size?: ButtonSize
  title?: string
  className?: string
} & (
  | {
      render: ReactElement
      playing?: undefined
      onPlay?: undefined
      children?: undefined
      resumes?: undefined
      menu?: undefined
      disabled?: undefined
    }
  | {
      render?: undefined
      playing: boolean
      onPlay: () => void
      children?: ReactNode
      resumes?: boolean
      menu?: PlayMenu | undefined
      disabled?: boolean
    }
)

export function PlayButton({
  label,
  labelled = false,
  icon = Play,
  size = 'default',
  title,
  className,
  render,
  playing = false,
  onPlay,
  children,
  resumes = false,
  menu,
  disabled = false,
}: PlayButtonProps) {
  const { t } = useTranslation('common')
  const place = use(ButtonPlaceContext)
  const Sign = playing ? Square : Play
  if (children !== undefined)
    return (
      <ButtonBase
        label={label}
        title={title}
        tone="outline"
        fill={playing ? PLAY_LOOK : undefined}
        marked={playing}
        disabled={disabled}
        onClick={onPlay}
        className={cn(TILE, className)}
      >
        <Sign
          aria-hidden
          className={cn(
            'absolute top-1.5 right-1.5 size-2.5 fill-current',
            !playing && 'opacity-70',
          )}
        />
        {children}
      </ButtonBase>
    )
  const words = labelled || inPageToolbar(place)
  const main = words || size === 'large' || inPlayerBar(place)
  const name = playing ? t(resumes ? 'pause' : 'stop') : label
  const look = {
    title,
    size,
    main,
    ...(main ? { fill: PLAY_LOOK } : { tone: 'quiet' as const }),
    icon: playing ? (resumes ? Pause : Square) : icon,
    ...(words ? { children: name } : { label: name }),
  }
  const face = cn(!main && QUIET_LOOK, className)
  if (render) return <ButtonBase {...look} render={render} className={face} />
  const press = { disabled, onClick: onPlay }
  if (!menu) return <ButtonBase {...look} {...press} className={face} />
  return (
    <div role="group" aria-label={label} className={cn('flex min-w-0', PAIR[place], className)}>
      <ButtonBase
        {...look}
        {...press}
        className={cn('rounded-r-none', inPageToolbar(place) && 'w-auto flex-auto')}
      />
      <ActionMenu
        label={menu.label}
        align="end"
        actions={menu.actions}
        button={
          <ButtonBase
            fill={PLAY_LOOK}
            size={size}
            label={menu.label}
            icon={ChevronDown}
            disabled={disabled}
            className={cn(
              'flex-none shrink-0 rounded-l-none border-s border-s-play-foreground/20',
              place === 'foot' && 'w-11 min-w-0 small-phone:min-w-0',
              place === 'side' && 'h-auto max-h-none w-8',
            )}
          />
        }
      />
    </div>
  )
}
