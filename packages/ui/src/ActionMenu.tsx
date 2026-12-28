import { ChevronDown, Ellipsis, Plus, type LucideIcon } from 'lucide-react'
import {
  Fragment,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  use,
} from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from './lib/cn'
import { Button } from './Button'
import { ButtonPlaceContext } from './button-place'
import { LAPTOP, useMediaQuery } from './lib/use-media-query'
import { MenuSide } from './menu-side'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from './primitives/dropdown-menu'
import { useRowFocus } from './use-row-focus'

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

interface MenuOptions {
  actions: readonly MenuItem[]
  on?: 'bar' | 'row' | 'page'
  align?: 'start' | 'end'
  wide?: boolean
  releases?: boolean
  className?: string
  ref?: Ref<HTMLButtonElement>
}

type ActionMenuProps = MenuOptions &
  (
    | { button?: undefined; label?: string }
    | { button: 'more'; label?: string }
    | { button: 'create'; label: string }
    | { button: ReactElement; label: string }
  )

const shownOf = (actions: readonly MenuItem[]) => actions.filter((action) => !action.hidden)

const onlyAction = (actions: readonly MenuItem[]): MenuAction | undefined => {
  const [only, second] = shownOf(actions)
  return only && !second && 'onSelect' in only && only.checked === undefined ? only : undefined
}

export function ActionMenu(menu: ActionMenuProps) {
  if (shownOf(menu.actions).length === 0) return null
  if (menu.button === undefined || menu.button === 'more') return <MoreActions {...menu} />
  if (menu.button === 'create') return <CreateActions {...menu} />
  return <MenuFrom {...menu} button={menu.button} />
}

function MoreActions({ label, on, className, ...menu }: MenuOptions & { label?: string }) {
  const { t } = useTranslation('common')
  const rowFocus = useRowFocus()
  const place = use(ButtonPlaceContext)
  const inRow = on === 'row' || place === 'row'
  const name = label ?? t('more')
  const only = onlyAction(menu.actions)
  const kept = inRow ? rowFocus : {}
  return (
    <ButtonPlaceContext value={inRow ? 'row' : place}>
      {only?.icon ? (
        <Button
          {...kept}
          label={only.label}
          icon={only.icon}
          onClick={only.onSelect}
          className={className}
        />
      ) : (
        <MenuFrom
          align="end"
          {...menu}
          label={name}
          button={<Button {...kept} label={name} icon={Ellipsis} className={className} />}
        />
      )}
    </ButtonPlaceContext>
  )
}

function CreateActions({
  label,
  on = 'page',
  className,
  ...menu
}: MenuOptions & { label: string }) {
  const laptop = useMediaQuery(LAPTOP)
  const only = onlyAction(menu.actions)
  const name = only?.label ?? label
  const press = only ? { onClick: only.onSelect } : {}
  const button = laptop ? (
    <Button
      tone={on === 'page' ? 'primary' : 'outline'}
      icon={only?.icon ?? Plus}
      className={className}
      {...press}
    >
      {name}
      {only ? null : <ChevronDown aria-hidden />}
    </Button>
  ) : (
    <Button label={name} icon={Plus} className={className} {...press} />
  )
  return only ? button : <MenuFrom align="end" {...menu} label={name} button={button} />
}

const isChecked = (action: MenuItem) => 'checked' in action && action.checked !== undefined

function chosenOf(entries: readonly MenuItem[]): string | null | undefined {
  const choices = entries.filter(isChecked)
  const on = choices.filter((action) => 'checked' in action && action.checked)
  return choices.length > 1 && on.length <= 1 ? (on[0]?.key ?? null) : undefined
}

function MenuFrom({
  label,
  button,
  align = 'start',
  actions,
  wide = false,
  releases = false,
  ref,
}: Omit<MenuOptions, 'on' | 'className'> & { label: string; button: ReactElement }) {
  const [open, setOpen] = useState(false)
  const shown = shownOf(actions)
  const kept = shown.filter((action) => !('destructive' in action && action.destructive))
  const destructive = shown.filter((action) => 'destructive' in action && action.destructive)
  const item = (action: MenuItem, oneOf = false): ReactNode => {
    const face = (
      <>
        {action.icon ? <action.icon aria-hidden /> : null}
        <span className="min-w-0 flex-1 truncate large-text:py-2 large-text:leading-snug large-text:hyphens-long-words large-text:wrap-break-word large-text:whitespace-normal">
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
          <DropdownMenuSubTrigger className="[&_svg:not([class*=size-])]:size-5">
            {face}
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent aria-label={action.label} className="min-w-50">
            {grouped(action.items.filter((each) => !each.hidden))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      )
    if (action.checked !== undefined && oneOf)
      return (
        <DropdownMenuRadioItem
          key={action.key}
          value={action.key}
          closeOnClick
          className={cn(ITEM, 'pr-10')}
          onClick={action.onSelect}
        >
          {face}
        </DropdownMenuRadioItem>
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
    groupsOf(entries).map((group, at) => {
      const chosen = chosenOf(group.actions)
      const items = group.actions.map((action) => item(action, chosen !== undefined))
      return (
        <Fragment key={`${group.name ?? ''}-${at}`}>
          {at > 0 ? <DropdownMenuSeparator /> : null}
          <DropdownMenuGroup>
            {group.name && !group.actions[0]?.unnamed ? (
              <DropdownMenuLabel className="pt-3 pb-1">{group.name}</DropdownMenuLabel>
            ) : null}
            {chosen === undefined ? (
              items
            ) : (
              <DropdownMenuRadioGroup value={chosen}>{items}</DropdownMenuRadioGroup>
            )}
          </DropdownMenuGroup>
        </Fragment>
      )
    })
  const side = use(MenuSide)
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
        render={button}
        {...(releases
          ? {
              onClick: () => setOpen(!open),
              onKeyDown: (event: KeyboardEvent<HTMLElement>) => {
                if (!['Enter', ' ', 'ArrowDown'].includes(event.key)) return
                event.preventDefault()
                setOpen(true)
              },
            }
          : {})}
      />
      <DropdownMenuContent
        aria-label={label}
        align={align}
        side={side}
        className={cn(
          'w-auto max-w-[min(20rem,calc(100vw-2rem))]',
          wide ? 'min-w-[min(17.5rem,calc(100vw-2rem))]' : 'min-w-[min(15rem,calc(100vw-2rem))]',
        )}
      >
        {grouped(kept)}
        {destructive.length > 0 ? (
          <>
            {kept.length > 0 ? <DropdownMenuSeparator /> : null}
            <DropdownMenuGroup>{destructive.map((action) => item(action))}</DropdownMenuGroup>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
