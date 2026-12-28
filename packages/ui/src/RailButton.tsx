import { Tabs } from '@base-ui/react/tabs'
import type { LucideIcon } from 'lucide-react'
import { cn } from './lib/cn'

const RAIL_BUTTON =
  'mx-1 flex h-15 min-h-11 cursor-pointer flex-col items-center justify-center gap-1 rounded-control text-foreground transition-colors duration-quick ease-out hover:bg-muted hover:duration-0 focus-visible:-outline-offset-3 data-active:bg-chosen data-active:text-chosen-foreground data-active:ring-2 data-active:ring-chosen-edge data-active:ring-inset'

function RailFace({
  label,
  icon: Icon,
  selected,
}: {
  label: string
  icon: LucideIcon
  selected: boolean
}) {
  return (
    <>
      <Icon aria-hidden className="size-5.5" strokeWidth={2} />
      <span className={cn('text-xs/[1.2]', selected ? 'font-semibold' : 'font-medium')}>
        {label}
      </span>
    </>
  )
}

export function RailButton({
  label,
  icon,
  value,
  tip,
  onClick,
}: {
  label: string
  icon: LucideIcon
  value?: string
  tip?: string
  onClick(): void
}) {
  if (value === undefined)
    return (
      <button type="button" title={tip} onClick={onClick} className={RAIL_BUTTON}>
        <RailFace label={label} icon={icon} selected={false} />
      </button>
    )
  return (
    <Tabs.Tab
      value={value}
      title={tip}
      onClick={onClick}
      className={RAIL_BUTTON}
      render={(props, state) => (
        <button {...props}>
          <RailFace label={label} icon={icon} selected={state.active} />
        </button>
      )}
    />
  )
}
