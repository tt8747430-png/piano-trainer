import { ChevronDown, type LucideIcon } from 'lucide-react'
import { use, type ComponentProps, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '../lib/cn'
import { PLAY_LOOK } from '../play-look'
import { ToolbarItem } from '../Toolbar'
import { COARSE_REACH } from './coarse-reach'
import { PlayerBarFormContext } from './player-bar-form'

const BASE =
  'relative flex cursor-pointer items-center justify-center rounded-control transition-colors duration-quick ease-out hover:duration-0 disabled:cursor-default disabled:opacity-50'

const FORMS = {
  laptop: {
    icon: 'size-10',
    wide: 'h-10',
    drawing: 'size-5',
    reach: COARSE_REACH,
    plain: 'hover:bg-inverse-foreground/10 active:bg-inverse-foreground/20',
    solid:
      'bg-inverse-foreground text-inverse hover:bg-inverse-foreground/90 active:bg-inverse-foreground/80',
    outlined: 'ring-1 ring-inverse-muted ring-inset',
  },
  phone: {
    icon: 'h-11 w-11 min-w-6 shrink',
    wide: 'h-11',
    drawing: 'size-6',
    reach: '',
    plain: 'hover:bg-muted active:bg-muted-strong',
    solid: 'bg-muted hover:bg-muted-strong active:bg-muted-strong',
    outlined: 'ring-1 ring-border ring-inset',
  },
} as const

const CHOSEN =
  'bg-chosen text-chosen-foreground ring-2 ring-chosen-edge ring-inset hover:bg-chosen active:bg-chosen'

type ButtonProps = Omit<ComponentProps<'button'>, 'aria-label' | 'children' | 'value'>

export function PlayerBarControl({
  label,
  tip = label,
  on = false,
  tone = 'plain',
  shape = 'icon',
  className,
  children,
  ...props
}: ButtonProps & {
  label: string
  tip?: string
  on?: boolean
  tone?: 'plain' | 'solid' | 'play'
  shape?: 'icon' | 'wide'
  children: ReactNode
}) {
  const form = FORMS[use(PlayerBarFormContext)]
  return (
    <ToolbarItem>
      <button
        type="button"
        aria-label={label}
        title={tip}
        data-on={on ? '' : undefined}
        {...props}
        className={cn(
          'shrink-0',
          BASE,
          form.reach,
          form[shape],
          tone === 'play' ? PLAY_LOOK : form[tone],
          on && CHOSEN,
          className,
        )}
      >
        {children}
      </button>
    </ToolbarItem>
  )
}

export function PlayerBarButton({
  label,
  icon: Icon,
  text,
  value,
  on,
  end = false,
  className,
  ...props
}: ButtonProps & {
  label: string
  icon?: LucideIcon
  text?: string
  value?: string
  on?: boolean
  end?: boolean
}) {
  const { t } = useTranslation('common')
  const form = FORMS[use(PlayerBarFormContext)]
  const hasWords = value !== undefined || text !== undefined
  return (
    <PlayerBarControl
      label={value === undefined ? label : t('pickedValue', { value, label })}
      tip={label}
      on={on}
      tone={value === undefined ? 'plain' : 'solid'}
      shape={hasWords ? 'wide' : 'icon'}
      {...(value === undefined ? {} : { 'aria-haspopup': 'dialog' })}
      {...props}
      className={cn(
        hasWords && 'gap-2 px-3 text-sm font-semibold whitespace-nowrap tabular-nums',
        text !== undefined && form.outlined,
        end && 'min-[27.5rem]:ms-auto',
        className,
      )}
    >
      {Icon ? <Icon aria-hidden className={form.drawing} strokeWidth={2} /> : null}
      {text === undefined ? null : <span className="max-xl:hidden">{text}</span>}
      {value === undefined ? null : (
        <>
          {value}
          <ChevronDown aria-hidden className="size-4" strokeWidth={2} />
        </>
      )}
    </PlayerBarControl>
  )
}
