import { keepFocus } from './lib/keep-focus'
import { ChevronDown, ChevronUp, Pin } from 'lucide-react'
import { Tabs } from '@base-ui/react/tabs'
import {
  use,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
} from 'react'
import { useTranslation } from 'react-i18next'
import { ActionMenu, type MenuAction } from './ActionMenu'
import { Button } from './Button'
import { cn } from './lib/cn'
import { elementIn } from './lib/elements'
import { useElementWidth } from './lib/use-element-size'
import { PanelMemoryContext } from './panel-memory'
import { PLACE } from './place-look'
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
  readonly whyOff?: string | undefined
}

function GroupTools({ group, folded }: { group: RibbonGroup; folded: boolean }) {
  if (group.actions === undefined) return group.children
  const { reason } = group
  if (!folded)
    return group.actions.map(
      ({
        key,
        icon,
        label,
        value,
        checked,
        chosen = checked,
        destructive,
        disabled,
        unavailable,
        onSelect,
      }) => (
        <Button
          key={key}
          {...(icon ? { icon } : {})}
          {...(chosen === undefined ? {} : { pressed: chosen })}
          {...(destructive ? { tone: 'destructive-ghost' } : {})}
          {...(reason || unavailable ? { reason: reason ?? unavailable } : { disabled })}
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
  whyOff,
}: {
  label: string
  groups: readonly RibbonGroup[]
  whyOff: string | undefined
}) {
  const groups = given
    .map((group) =>
      group.actions ? { ...group, actions: group.actions.filter(({ hidden }) => !hidden) } : group,
    )
    .filter(({ actions }) => actions?.length !== 0)
  const row = useRef<HTMLDivElement>(null)
  const width = useElementWidth(row)
  const names = groups.flatMap((group) => [
    group.label,
    ...(group.actions ?? []).map(({ label: name, value = '', chosen }) =>
      [name, value, chosen ? '*' : ''].join(''),
    ),
  ])
  const room = `${width} ${names.join(' ')} ${whyOff ?? ''}`
  const [fold, setFold] = useState({ room, count: 0 })
  if (fold.room !== room) setFold({ room, count: 0 })
  const longestFirst = groups
    .filter(({ actions }) => actions !== undefined && actions.length > 1)
    .toSorted((a, b) => (b.actions?.length ?? 0) - (a.actions?.length ?? 0))
  const folded = new Set(longestFirst.slice(0, fold.count).map((group) => group.label))
  const steps = longestFirst.length + (whyOff === undefined ? 0 : 1)
  useLayoutEffect(() => {
    const line = row.current
    if (line && fold.count < steps && line.scrollWidth > line.clientWidth)
      setFold({ room, count: fold.count + 1 })
  }, [room, fold.count, steps])
  return (
    <div
      ref={row}
      className="-m-1 scroll-edges-x overflow-x-auto overscroll-x-contain rounded-control p-1 scrollbar-none"
    >
      <Toolbar label={label} onMouseDown={keepFocus} className="h-12 w-max gap-1">
        {groups.map((group, at) => (
          <div
            key={group.label}
            role="group"
            aria-label={group.label}
            className="flex items-center gap-1"
          >
            {at > 0 ? <ToolSeparator /> : null}
            <GroupTools group={group} folded={folded.has(group.label)} />
          </div>
        ))}
        {whyOff === undefined ? null : (
          <p
            className={cn(
              'ps-3 text-sm text-muted-foreground',
              fold.count > longestFirst.length
                ? 'w-36 leading-tight text-balance'
                : 'whitespace-nowrap',
            )}
          >
            {whyOff}
          </p>
        )}
      </Toolbar>
    </div>
  )
}

const RIBBON = 'ribbon'

function useRibbonPin() {
  const { hidden, hide } = use(PanelMemoryContext)
  const pinned = !hidden.includes(RIBBON)
  const root = useRef<HTMLDivElement>(null)
  const inside = useRef<Event | null>(null)
  const [dropped, setDropped] = useState(false)
  const over = !pinned && dropped
  useEffect(() => {
    if (!over) return
    const gesture = new AbortController()
    window.addEventListener(
      'pointerdown',
      (event) => {
        if (inside.current !== event) setDropped(false)
      },
      { signal: gesture.signal },
    )
    window.addEventListener(
      'keydown',
      (event) => {
        const menu = event.target instanceof Element && event.target.closest('[role=menu]')
        if (event.key !== 'Escape' || event.defaultPrevented || menu) return
        if (root.current?.contains(document.activeElement))
          elementIn(root.current, '[role=tab][aria-selected=true]', HTMLElement)?.focus()
        setDropped(false)
      },
      { signal: gesture.signal },
    )
    return () => gesture.abort()
  }, [over])
  return {
    root,
    pinned,
    over,
    drop: setDropped,
    pin: (next: boolean) => {
      hide([RIBBON], !next)
      setDropped(false)
    },
    notePress: (event: PointerEvent) => {
      inside.current = event.nativeEvent
    },
  }
}

export function Ribbon<Key extends string>({
  label,
  tabs,
  value,
  onChange,
  tools,
  attached = false,
}: {
  label: string
  tabs: readonly RibbonTab<Key>[]
  value: Key
  onChange: (tab: Key) => void
  tools?: ReactNode
  attached?: boolean
}) {
  const { t } = useTranslation('common')
  const { root, pinned, over, drop, pin, notePress } = useRibbonPin()
  const chosen = tabs.find((tab) => tab.key === value) ?? tabs[0]
  const open = pinned || over ? chosen : undefined
  return (
    <Tabs.Root
      ref={root}
      value={open?.key ?? null}
      onValueChange={(next) => {
        const tab = tabs.find((each) => each.key === next)
        if (!tab) return
        onChange(tab.key)
        drop(true)
      }}
      onPointerDownCapture={notePress}
      className={cn(
        'relative flex min-w-0 flex-col gap-1 print:hidden',
        attached &&
          'sticky top-screen-bar z-dock -mx-gutter border-b border-border bg-background px-[calc(var(--gutter)-0.75rem)] pb-2',
      )}
    >
      <div className="flex h-10 items-center gap-1 pointer-coarse:h-11">
        <Tabs.List aria-label={label} className="flex gap-1">
          {tabs.map((tab) => (
            <Tabs.Tab
              key={tab.key}
              value={tab.key}
              onMouseDown={keepFocus}
              onClick={() => {
                if (over && tab.key === open?.key) drop(false)
              }}
              onDoubleClick={() => pin(!pinned)}
              className={cn(PLACE, 'h-10 px-3 text-sm pointer-coarse:h-11')}
            >
              {tab.label}
            </Tabs.Tab>
          ))}
        </Tabs.List>
        <div className="ms-auto flex items-center gap-1">
          {tools}
          <Button
            tone="ghost"
            icon={pinned ? ChevronUp : Pin}
            label={t(pinned ? 'ribbon.unpin' : 'ribbon.pin')}
            onMouseDown={keepFocus}
            onClick={() => pin(!pinned)}
          />
        </div>
      </div>
      {open ? (
        <TabPanel
          value={open.key}
          className={cn(
            'min-w-0 px-1',
            over
              ? 'absolute top-full z-raised mt-1 layer transition-[opacity,translate] duration-quick ease-out starting:-translate-y-1 starting:opacity-0'
              : 'rounded-card bg-muted',
            over && (attached ? 'inset-x-[calc(var(--gutter)-0.75rem)]' : 'inset-x-0'),
          )}
        >
          <RibbonTools
            key={open.key}
            label={open.label}
            groups={open.groups}
            whyOff={open.whyOff}
          />
        </TabPanel>
      ) : null}
    </Tabs.Root>
  )
}
