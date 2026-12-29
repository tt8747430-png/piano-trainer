import { keepFocus } from './lib/keep-focus'
import { ChevronDown } from 'lucide-react'
import { Tabs } from '@base-ui/react/tabs'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ActionMenu, type MenuAction } from './ActionMenu'
import { Button } from './Button'
import { ButtonPlaceContext } from './button-place'
import { cn } from './lib/cn'
import { useElementSize } from './lib/use-element-size'
import { TabPanel } from './TabPanel'
import { Toolbar, ToolSeparator } from './Toolbar'

type RibbonGroup = { readonly label: string } & (
  | {
      readonly actions: readonly MenuAction[]
      readonly reason?: string | undefined
      readonly children?: undefined
    }
  | { readonly children: ReactNode; readonly actions?: undefined }
)

interface RibbonTab<Key extends string> {
  readonly key: Key
  readonly label: string
  readonly groups: readonly RibbonGroup[]
}

function GroupTools({ group, folded }: { group: RibbonGroup; folded: boolean }) {
  if (group.actions === undefined) return group.children
  const { reason } = group
  if (!folded)
    return group.actions.map(
      ({ key, icon, label, value, checked, chosen = checked, destructive, disabled, onSelect }) => (
        <Button
          key={key}
          {...(icon ? { icon } : {})}
          {...(chosen === undefined ? {} : { pressed: chosen })}
          {...(destructive ? { tone: 'destructive-ghost' } : {})}
          {...(reason ? { reason } : { disabled })}
          onClick={onSelect}
        >
          {label}
          {value === undefined ? null : (
            <span className="font-normal text-muted-foreground tabular-nums">{value}</span>
          )}
        </Button>
      ),
    )
  const chosen = group.actions.find((action) => action.chosen)
  const icon = chosen?.icon
  const label = chosen?.label ?? group.label
  if (reason)
    return (
      <Button {...(icon ? { icon } : {})} reason={reason}>
        {label}
        <ChevronDown aria-hidden />
      </Button>
    )
  return (
    <ActionMenu
      label={label}
      button={
        <Button {...(icon ? { icon } : {})}>
          {label}
          <ChevronDown aria-hidden />
        </Button>
      }
      actions={group.actions.map(({ heading: _shown, ...action }) => action)}
    />
  )
}

function RibbonTools({
  label,
  groups: given,
  className,
}: {
  label: string
  groups: readonly RibbonGroup[]
  className: string
}) {
  const groups = given
    .map((group) =>
      group.actions ? { ...group, actions: group.actions.filter(({ hidden }) => !hidden) } : group,
    )
    .filter(({ actions }) => actions?.length !== 0)
  const row = useRef<HTMLDivElement>(null)
  const { width } = useElementSize(row)
  const names = groups.flatMap((group) => [
    group.label,
    ...(group.actions ?? []).map(({ label: name, value = '', chosen }) =>
      [name, value, chosen ? '*' : ''].join(''),
    ),
  ])
  const room = `${width} ${names.join(' ')}`
  const [fold, setFold] = useState({ room, count: 0 })
  if (fold.room !== room) setFold({ room, count: 0 })
  const longestFirst = groups
    .filter(({ actions }) => actions !== undefined && actions.length > 1)
    .toSorted((a, b) => (b.actions?.length ?? 0) - (a.actions?.length ?? 0))
  const folded = new Set(longestFirst.slice(0, fold.count).map((group) => group.label))
  useLayoutEffect(() => {
    const line = row.current
    if (line && fold.count < longestFirst.length && line.scrollWidth > line.clientWidth)
      setFold({ room, count: fold.count + 1 })
  }, [room, fold.count, longestFirst.length])
  return (
    <div
      ref={row}
      className={cn(
        'scroll-edges-x overflow-x-auto overscroll-x-contain scrollbar-none',
        className,
      )}
    >
      <ButtonPlaceContext value="ribbon">
        <Toolbar label={label} onMouseDown={keepFocus} className="h-12 w-max gap-1">
          {groups.map((group, at) => (
            <div
              key={group.label}
              role="group"
              aria-label={group.label}
              className="flex items-center gap-0.5"
            >
              {at > 0 ? <ToolSeparator /> : null}
              <GroupTools group={group} folded={folded.has(group.label)} />
            </div>
          ))}
        </Toolbar>
      </ButtonPlaceContext>
    </div>
  )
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
              onMouseDown={keepFocus}
              className="relative h-11 rounded-inner px-3 text-sm font-semibold text-muted-foreground reacts after:absolute after:inset-x-3 after:bottom-0 after:h-0.75 after:rounded-t-full hover:text-foreground focus-visible:-outline-offset-4 aria-selected:text-link aria-selected:after:bg-primary"
            >
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        {tools ? <div className="ms-auto flex items-center">{tools}</div> : null}
      </div>
      <TabPanel value={open?.key ?? null} className="min-w-0">
        {open ? (
          <RibbonTools
            key={open.key}
            label={open.label}
            groups={open.groups}
            className={pinned ? 'px-[calc(var(--gutter)-0.625rem)]' : 'rounded-b-card px-2'}
          />
        ) : null}
      </TabPanel>
    </Tabs.Root>
  )
}
