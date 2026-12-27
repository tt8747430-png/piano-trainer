import type { LucideIcon } from 'lucide-react'
import {
  Fragment,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  useContext,
} from 'react'
import { cn } from '@/shared/lib'
import { Button } from './primitives/button'
import { MenuSide } from './menu-side'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu'

interface MenuEntry {
  readonly key: string
  readonly label: string
  readonly hidden?: boolean
  readonly icon?: LucideIcon
  readonly group?: string
  readonly unnamed?: boolean
  readonly value?: string
}

export interface MenuAction extends MenuEntry {
  readonly onSelect: () => void
  readonly destructive?: boolean
  readonly checked?: boolean
}

interface MenuSubmenu extends MenuEntry {
  readonly items: readonly MenuAction[]
}

export type MenuItem = MenuAction | MenuSubmenu

interface MenuGroup<Item> {
  readonly name: string | undefined
  readonly actions: Item[]
}

function groupsOf<Item extends MenuEntry>(actions: readonly Item[]): MenuGroup<Item>[] {
  const groups: MenuGroup<Item>[] = []
  for (const action of actions) {
    const last = groups.at(-1)
    if (last && last.name === action.group) last.actions.push(action)
    else groups.push({ name: action.group, actions: [action] })
  }
  return groups
}

const ITEM = '[&_svg:not([class*=size-])]:size-5'

export function ActionMenu({
  label,
  trigger,
  render = <Button variant="outline" />,
  align = 'start',
  actions = [],
  wide = false,
  releases = false,
  ref,
}: {
  label: string
  trigger: ReactNode
  render?: ReactElement
  align?: 'start' | 'end'
  actions?: readonly MenuItem[]
  wide?: boolean
  releases?: boolean
  ref?: Ref<HTMLButtonElement>
}) {
  const [open, setOpen] = useState(false)
  const shown = actions.filter((action) => !action.hidden)
  const kept = shown.filter((action) => !('destructive' in action && action.destructive))
  const destructive = shown.filter((action) => 'destructive' in action && action.destructive)
  const item = (action: MenuItem): ReactNode => {
    const face = (
      <>
        {action.icon ? <action.icon aria-hidden /> : null}
        <span className="min-w-0 flex-1 truncate large-text:py-1.5 large-text:leading-snug large-text:hyphens-long-words large-text:wrap-break-word large-text:whitespace-normal">
          {action.label}
        </span>
        {action.value === undefined ? null : (
          <span className="flex-none text-muted-foreground tabular-nums">{action.value}</span>
        )}
      </>
    )
    if ('items' in action)
      return (
        <DropdownMenuSub key={action.key}>
          <DropdownMenuSubTrigger className="min-h-11 gap-3 px-4 text-base [&_svg:not([class*=size-])]:size-5">
            {face}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent aria-label={action.label} className="min-w-50">
            {grouped(action.items.filter((each) => !each.hidden))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      )
    return action.checked === undefined ? (
      <DropdownMenuItem
        key={action.key}
        variant={action.destructive ? 'destructive' : 'default'}
        className={ITEM}
        onClick={action.onSelect}
      >
        {face}
      </DropdownMenuItem>
    ) : (
      <DropdownMenuCheckboxItem
        key={action.key}
        checked={action.checked}
        closeOnClick
        className={cn(ITEM, 'pr-10')}
        onClick={action.onSelect}
      >
        {face}
      </DropdownMenuCheckboxItem>
    )
  }
  const grouped = (entries: readonly MenuItem[]): ReactNode =>
    groupsOf(entries).map((group, at) => (
      <Fragment key={`${group.name ?? ''}-${at}`}>
        {at > 0 ? <DropdownMenuSeparator /> : null}
        <DropdownMenuGroup>
          {group.name && !group.actions[0]?.unnamed ? (
            <DropdownMenuLabel className="px-4 pt-2.5 pb-0.5">{group.name}</DropdownMenuLabel>
          ) : null}
          {group.actions.map(item)}
        </DropdownMenuGroup>
      </Fragment>
    ))
  const side = useContext(MenuSide)
  if (shown.length === 0) return null
  return (
    <DropdownMenu
      modal={false}
      {...(releases
        ? {
            open,
            onOpenChange: (next: boolean) => {
              if (!next) setOpen(false)
            },
          }
        : {})}
    >
      <DropdownMenuTrigger
        ref={ref}
        render={render}
        {...(releases
          ? {
              onClick: () => setOpen(!open),
              onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
                if (['Enter', ' ', 'ArrowDown'].includes(event.key)) setOpen(true)
              },
            }
          : {})}
      >
        {trigger}
      </DropdownMenuTrigger>
      <DropdownMenuContent
        aria-label={label}
        align={align}
        side={side}
        className={cn(
          'w-auto max-w-[min(20rem,calc(100vw-2rem))] overscroll-contain',
          wide ? 'min-w-[min(17.5rem,calc(100vw-2rem))]' : 'min-w-[min(15rem,calc(100vw-2rem))]',
        )}
      >
        {grouped(kept)}
        {destructive.length > 0 ? (
          <>
            {kept.length > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuGroup>{destructive.map(item)}</DropdownMenuGroup>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
