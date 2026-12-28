import { Tabs } from '@base-ui/react/tabs'
import { cn } from '../lib/cn'
import { TabPanel } from '../TabPanel'
import { COARSE_REACH } from '../lib/coarse-reach'
import { useModeTabs, type ScoreMode } from './mode-tabs'

export function ModeScreen({
  mode,
  ...props
}: { mode: ScoreMode } & Omit<Tabs.Root.Props, 'value'>) {
  return <Tabs.Root value={mode} {...props} />
}

export function ModePanel({
  mode,
  ...props
}: { mode: ScoreMode } & Omit<Tabs.Panel.Props, 'value'>) {
  return <TabPanel value={mode} {...props} />
}

const LOOKS = {
  bar: {
    list: 'flex h-10 shrink-0 items-center gap-1 rounded-control ring-[1.5px] ring-inverse-foreground/55 ring-inset',
    tab: cn('relative h-10 shrink-0 rounded-control px-4 font-semibold', COARSE_REACH),
    rest: 'text-inverse-foreground not-aria-disabled:hover:bg-inverse-foreground/10',
  },
  wide: {
    list: 'flex gap-0.5 rounded-control bg-muted p-0.5',
    tab: 'h-11 flex-1 justify-center rounded-inner font-semibold large-text:min-w-0 large-text:gap-1 large-text:text-[4.5vw]',
    rest: 'text-foreground',
  },
} as const

export function PlayerModeTabs({
  wide = false,
  ...props
}: { wide?: boolean } & Parameters<typeof useModeTabs>[0]) {
  const { label, tabs } = useModeTabs(props)
  const look = LOOKS[wide ? 'wide' : 'bar']
  return (
    <Tabs.List aria-label={label} className={look.list}>
      {tabs.map(({ which, icon: Icon, label: name, chosen, reason, onClick }) => (
        <Tabs.Tab
          key={which}
          value={which}
          title={reason}
          disabled={reason !== undefined}
          onClick={onClick}
          className={cn(
            'flex cursor-pointer items-center gap-2 text-sm whitespace-nowrap transition-colors duration-quick ease-out hover:duration-0 aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
            look.tab,
            chosen ? 'chosen-look' : look.rest,
          )}
        >
          <Icon aria-hidden className={wide ? 'size-5' : 'size-4.5'} strokeWidth={2} />
          {name}
        </Tabs.Tab>
      ))}
    </Tabs.List>
  )
}
