import { ChevronDown, Pause, Play, Square, type LucideIcon } from 'lucide-react'
import { use, type ReactElement, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, type MenuItem } from './ActionMenu'
import { Button } from './Button'
import { inPageToolbar, inPlayerBar } from './button-look'
import { ButtonPlaceContext, type ButtonPlace } from './button-place'
import { cn } from './lib/cn'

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

type Named =
  | { children: string; label?: undefined; tile?: undefined }
  | { children?: undefined; label: string; tile?: ReactNode }

type PlayButtonProps = Named & {
  icon?: LucideIcon
  size?: 'default' | 'large'
  wide?: boolean
  title?: string
  className?: string
} & (
    | {
        render: ReactElement
        playing?: undefined
        onPlay?: undefined
        resumes?: undefined
        menu?: undefined
        reason?: undefined
      }
    | {
        render?: undefined
        playing: boolean
        onPlay: () => void
        resumes?: boolean
        menu?: PlayMenu | undefined
        reason?: string | undefined
      }
  )

export function PlayButton({
  children,
  label,
  tile,
  icon = Play,
  size = 'default',
  wide = false,
  title,
  className,
  render,
  playing = false,
  onPlay,
  resumes = false,
  menu,
  reason,
}: PlayButtonProps) {
  const { t } = useTranslation('common')
  const place = use(ButtonPlaceContext)
  const off = reason ? { reason } : {}
  if (tile !== undefined) {
    const Sign = playing ? Square : Play
    return (
      <Button
        data-slot="tile"
        label={label}
        title={title}
        tone="outline"
        pressed={playing}
        pressedTone="yellow"
        {...off}
        onClick={onPlay}
        className={cn(TILE, className)}
      >
        <Sign
          aria-hidden
          className={cn(
            'absolute top-1.5 right-1.5 size-2.5 fill-current print:hidden',
            !playing && 'opacity-70',
          )}
        />
        {tile}
      </Button>
    )
  }
  const name = children ?? label
  const halt = t(resumes ? 'pause' : 'stop')
  const said = playing ? halt : name
  const words = children !== undefined || inPageToolbar(place)
  const yellow = words || size === 'large' || inPlayerBar(place)
  const look = {
    title,
    size,
    wide,
    tone: yellow ? ('yellow' as const) : ('quiet-yellow' as const),
    icon: playing ? (resumes ? Pause : Square) : icon,
    ...(words ? { children: said, ...(render ? {} : { roomFor: [name, halt] }) } : { label: said }),
  }
  if (render) return <Button {...look} render={render} className={className} />
  if (!menu)
    return (
      <Button
        {...look}
        {...off}
        data-playing={playing || undefined}
        onClick={onPlay}
        className={className}
      />
    )
  return (
    <div role="group" aria-label={name} className={cn('flex min-w-0', PAIR[place], className)}>
      <Button
        {...look}
        {...off}
        data-playing={playing || undefined}
        onClick={onPlay}
        className={cn(
          'rounded-r-none',
          inPageToolbar(place) && 'w-auto flex-auto',
          place === 'foot' &&
            'narrow-phone:px-2 narrow-phone:[&_svg]:hidden large-text:[[role=group]:nth-child(2):last-child>&]:text-[5.5vw]',
        )}
      />
      <ActionMenu
        label={menu.label}
        align="end"
        actions={menu.actions}
        button={
          <Button
            {...off}
            tone={look.tone}
            size={size}
            label={menu.label}
            icon={ChevronDown}
            className={cn(
              'flex-none shrink-0 rounded-l-none border-s border-s-ink/20',
              place === 'foot' && 'w-11 large-text:[&_svg]:inline',
              place === 'side' && 'w-8',
            )}
          />
        }
      />
    </div>
  )
}
