import { Tabs } from '@base-ui/react/tabs'
import type { LucideIcon } from 'lucide-react'
import type { ComponentProps, ReactNode } from 'react'
import { CHOSEN } from './button-look'
import { cn } from './lib/cn'
import { Button } from './primitives/button'
import { TabPanel } from './TabPanel'
import { Toolbar } from './Toolbar'

export interface RibbonTab<Key extends string> {
  readonly key: Key
  readonly label: string
  readonly content: ReactNode
}

export function Ribbon<Key extends string>({
  label,
  tabs,
  value,
  onChange,
  tools,
  pinned = false,
}: {
  label: string
  tabs: readonly RibbonTab<Key>[]
  value: Key
  onChange: (tab: Key) => void
  tools?: ReactNode
  pinned?: boolean
}) {
  const open = tabs.find((tab) => tab.key === value) ?? tabs[0]
  return (
    <Tabs.Root
      value={open?.key ?? null}
      onValueChange={(next) => {
        const tab = tabs.find((each) => each.key === next)
        if (tab) onChange(tab.key)
      }}
      className={cn(
        'flex min-w-0 flex-col bg-card print:hidden',
        pinned
          ? 'sticky top-screen-bar z-dock -mx-gutter border-b border-border'
          : 'rounded-card border border-border',
      )}
    >
      <div className={cn('flex items-center gap-1 line-b', pinned ? 'px-gutter' : 'px-3')}>
        <Tabs.List aria-label={label} className={cn('flex gap-1', pinned && '-ms-3')}>
          {tabs.map((tab) => (
            <Tabs.Tab
              key={tab.key}
              value={tab.key}
              onMouseDown={(event) => event.preventDefault()}
              className="relative h-11 rounded-inner px-3 text-sm font-semibold text-muted-foreground transition-colors duration-quick ease-out after:absolute after:inset-x-3 after:bottom-0 after:h-0.75 after:rounded-t-full hover:text-foreground hover:duration-0 focus-visible:-outline-offset-4 aria-selected:text-link aria-selected:after:bg-primary"
            >
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {tools ? <div className="ms-auto flex items-center">{tools}</div> : null}
      </div>
      <TabPanel value={open?.key ?? null} className="min-w-0">
        <Toolbar
          label={open?.label ?? label}
          className={cn(
            'scroll-edges-x flex min-h-33 items-stretch overflow-x-auto overscroll-x-contain py-2',
            pinned ? 'px-[calc(var(--gutter)-0.75rem)]' : 'rounded-b-card px-1',
          )}
        >
          {open?.content}
        </Toolbar>
      </TabPanel>
    </Tabs.Root>
  )
}

export function RibbonGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div
      role="group"
      aria-label={label}
      className="flex shrink-0 flex-col gap-1 px-3 not-first:line-s"
    >
      <div className="grid flex-1 auto-cols-max grid-flow-col grid-rows-3 gap-x-1">{children}</div>
      <span aria-hidden className="text-center text-xs text-muted-foreground">
        {label}
      </span>
    </div>
  )
}

export function RibbonTool({
  label,
  icon: Icon,
  pressed,
  tall = false,
  className,
  onMouseDown,
  ...props
}: {
  label: string
  icon: LucideIcon
  pressed?: boolean | undefined
  tall?: boolean
} & Omit<ComponentProps<'button'>, 'aria-label' | 'aria-pressed' | 'children' | 'ref'>) {
  return (
    <Button
      variant="ghost"
      aria-pressed={pressed}
      onMouseDown={(event) => {
        if (!props.draggable) event.preventDefault()
        onMouseDown?.(event)
      }}
      className={cn(
        'px-2 text-sm font-normal focus-visible:-outline-offset-2',
        tall
          ? "row-span-3 h-full w-24 flex-col justify-center gap-2 text-center leading-tight whitespace-normal [&_svg:not([class*='size-'])]:size-7"
          : "h-8 justify-start gap-2 pointer-coarse:h-11 [&_svg:not([class*='size-'])]:size-4.5",
        pressed && CHOSEN,
        className,
      )}
      {...props}
    >
      <Icon aria-hidden strokeWidth={tall ? 1.5 : 1.75} />
      {label}
    </Button>
  )
}
