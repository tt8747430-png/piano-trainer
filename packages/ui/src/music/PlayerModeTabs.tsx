import { Tabs } from '@base-ui/react/tabs'
import { cn } from '../lib/cn'
import { TabPanel } from '../TabPanel'
import { COARSE_REACH } from './coarse-reach'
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

export function PlayerModeTabs(props: Parameters<typeof useModeTabs>[0]) {
  const { label, tabs } = useModeTabs(props)
  return (
    <Tabs.List
      aria-label={label}
      className="flex h-10 shrink-0 items-center gap-0.5 rounded-control ring-[1.5px] ring-inverse-foreground/55 ring-inset"
    >
      {tabs.map(({ which, icon: Icon, label: name, chosen, reason, onClick }) => (
        <Tabs.Tab
          key={which}
          value={which}
          title={reason}
          disabled={reason !== undefined}
          onClick={onClick}
          className={cn(
            'relative flex h-10 shrink-0 cursor-pointer items-center gap-2 rounded-control px-4 text-subhead font-semibold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out aria-disabled:cursor-not-allowed aria-disabled:opacity-50',
            COARSE_REACH,
            chosen
              ? 'bg-chosen text-chosen-foreground ring-2 ring-chosen-edge ring-inset'
              : 'text-inverse-foreground not-aria-disabled:hover:bg-inverse-foreground/10',
          )}
        >
          <Icon aria-hidden className="size-4.5" strokeWidth={2} />
          {name}
        </Tabs.Tab>
      ))}
    </Tabs.List>
  )
}
