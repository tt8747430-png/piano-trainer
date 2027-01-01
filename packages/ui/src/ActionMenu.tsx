import { ChevronDown, Ellipsis, type LucideIcon } from 'lucide-react'
import {
  Fragment,
  useCallback,
  useState,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
  use,
} from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from './Button'
import type { ButtonTone } from './button-look'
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
import { useFocusAfterMenu } from './use-focus-after-menu'
import { useRowFocus } from './use-row-focus'
import { useRowRightClick, type Point } from './use-row-right-click'

interface MenuEntry {
  readonly key: string
  readonly label: string
  readonly hidden?: boolean
  readonly icon?: LucideIcon
  readonly group?: string
  readonly heading?: string
  readonly value?: string
}

interface PlainAction extends MenuEntry {
  readonly onSelect: () => void
  readonly destructive?: boolean
  readonly disabled?: boolean
  readonly unavailable?: string | undefined
}

export type MenuAction = PlainAction &
  (
    | { readonly checked?: boolean; readonly chosen?: undefined }
    | { readonly chosen: boolean; readonly checked?: undefined }
  )

interface MenuSubmenu extends MenuEntry {
  readonly items: readonly MenuAction[]
}

export type MenuItem = MenuAction | MenuSubmenu

interface MenuGroup<Item> {
  readonly key: string
  readonly heading: string | undefined
  readonly actions: Item[]
}

function groupsOf<Item extends MenuEntry>(actions: readonly Item[]): MenuGroup<Item>[] {
  const groups: MenuGroup<Item>[] = []
  for (const action of actions) {
    const last = groups.at(-1)
    const key = action.heading ?? action.group ?? ''
    if (last?.key === key) last.actions.push(action)
    else groups.push({ key, heading: action.heading, actions: [action] })
  }
  return groups
}

interface MenuOptions {
  actions: readonly MenuItem[]
  align?: 'start' | 'end'
}

interface OwnButton {
  button?: undefined
  tone?: ButtonTone
  className?: string
}

interface GivenButton {
  button: ReactElement
  label: string
  opensOnRelease?: boolean
  ref?: Ref<HTMLButtonElement>
}

type ActionMenuProps = MenuOptions &
  (
    | (OwnButton & { icon?: undefined; label?: string })
    | (OwnButton & { icon: LucideIcon; label: string })
    | GivenButton
  )

const shownOf = (actions: readonly MenuItem[]) => actions.filter((action) => !action.hidden)

const onlyAction = (actions: readonly MenuItem[]): MenuAction | undefined => {
  const [only, second] = shownOf(actions)
  if (!only || second || !('onSelect' in only)) return undefined
  const { checked, chosen, value } = only
  return (checked ?? chosen ?? value) === undefined ? only : undefined
}

const toneOf = (only: MenuAction | undefined, tone: ButtonTone | undefined) =>
  only?.destructive ? 'destructive-ghost' : tone

export function ActionMenu(menu: ActionMenuProps) {
  if (shownOf(menu.actions).length === 0) return null
  if (menu.button) return <MenuFrom {...menu} />
  return menu.icon ? <NamedMenu {...menu} /> : <MoreMenu {...menu} />
}

function MoreMenu({
  label,
  tone,
  className,
  ...menu
}: MenuOptions & OwnButton & { label?: string }) {
  const { t } = useTranslation('common')
  const rowFocus = useRowFocus()
  const inRow = use(ButtonPlaceContext) === 'row'
  const name = label ?? t('more')
  const only = onlyAction(menu.actions)
  const alone = useFocusAfterMenu(only?.icon !== undefined)
  const look = { tone, className, ...(inRow ? rowFocus : { ref: alone }) }
  if (only?.icon)
    return (
      <Button
        {...look}
        tone={toneOf(only, tone)}
        label={only.label}
        icon={only.icon}
        disabled={only.disabled}
        {...(only.unavailable ? { reason: only.unavailable } : {})}
        onClick={only.onSelect}
      />
    )
  return (
    <MenuFrom
      align="end"
      {...menu}
      label={name}
      ofRow={inRow}
      button={<Button {...look} label={name} icon={Ellipsis} />}
    />
  )
}

function NamedMenu({
  label,
  icon,
  tone,
  className,
  ...menu
}: MenuOptions & OwnButton & { icon: LucideIcon; label: string }) {
  const laptop = useMediaQuery(LAPTOP)
  const only = onlyAction(menu.actions)
  const alone = useFocusAfterMenu(only !== undefined)
  const name = only?.label ?? label
  const look = {
    tone: toneOf(only, tone),
    className,
    ...(only
      ? {
          ref: alone,
          onClick: only.onSelect,
          disabled: only.disabled,
          ...(only.unavailable ? { reason: only.unavailable } : {}),
        }
      : {}),
  }
  const button = laptop ? (
    <Button {...look} icon={icon}>
      {name}
      {only ? null : <ChevronDown aria-hidden />}
    </Button>
  ) : (
    <Button {...look} label={name} icon={icon} />
  )
  return only ? button : <MenuFrom align="end" {...menu} label={name} button={button} />
}

const isOneOf = (action: MenuItem) => 'chosen' in action && action.chosen !== undefined

function MenuFrom({
  label,
  button,
  align = 'start',
  actions,
  opensOnRelease = false,
  ofRow = false,
  ref,
}: MenuOptions & GivenButton & { ofRow?: boolean }) {
  const [open, setOpen] = useState(false)
  const [pointed, setPointed] = useState<Point | null>(null)
  const rightClick = useRowRightClick(
    useCallback((at: Point) => {
      setPointed(at)
      setOpen(true)
    }, []),
  )
  const shown = shownOf(actions)
  const kept = shown.filter((action) => !('destructive' in action && action.destructive))
  const destructive = shown.filter((action) => 'destructive' in action && action.destructive)
  const item = (action: MenuItem): ReactNode => {
    const reason = 'unavailable' in action ? action.unavailable : undefined
    const face = (
      <>
        {action.icon ? <action.icon aria-hidden /> : null}
        <span className="min-w-0 flex-1 truncate large-text:leading-tight large-text:hyphens-long-words large-text:wrap-break-word large-text:whitespace-normal">
          {action.label}
          {reason === undefined ? null : (
            <span className="block text-sm text-pretty whitespace-normal">{reason}</span>
          )}
        </span>
        {action.value === undefined ? null : (
          <span className="flex-none text-muted-foreground tabular-nums">{action.value}</span>
        )}
      </>
    )
    if ('items' in action)
      return (
        <DropdownMenuSub key={action.key}>
          <DropdownMenuSubTrigger>{face}</DropdownMenuSubTrigger>
          <DropdownMenuSubContent aria-label={action.label}>
            {grouped(action.items.filter((each) => !each.hidden))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>
      )
    if (action.chosen !== undefined)
      return (
        <DropdownMenuRadioItem
          key={action.key}
          value={action.key}
          closeOnClick
          disabled={action.disabled === true || reason !== undefined}
          onClick={action.onSelect}
        >
          {face}
        </DropdownMenuRadioItem>
      )
    return action.checked === undefined ? (
      <DropdownMenuItem
        key={action.key}
        variant={action.destructive ? 'destructive' : 'default'}
        disabled={action.disabled === true || reason !== undefined}
        onClick={action.onSelect}
      >
        {face}
      </DropdownMenuItem>
    ) : (
      <DropdownMenuCheckboxItem
        key={action.key}
        checked={action.checked}
        closeOnClick
        disabled={action.disabled === true || reason !== undefined}
        onClick={action.onSelect}
      >
        {face}
      </DropdownMenuCheckboxItem>
    )
  }
  const grouped = (entries: readonly MenuItem[]): ReactNode =>
    groupsOf(entries).map((group, at) => {
      const chosen = group.actions.find((action) => 'chosen' in action && action.chosen)
      const items = group.actions.map(item)
      return (
        <Fragment key={`${group.key}-${at}`}>
          {at > 0 ? <DropdownMenuSeparator /> : null}
          <DropdownMenuGroup>
            {group.heading ? <DropdownMenuLabel>{group.heading}</DropdownMenuLabel> : null}
            {group.actions.some(isOneOf) ? (
              <DropdownMenuRadioGroup value={chosen?.key ?? null}>{items}</DropdownMenuRadioGroup>
            ) : (
              items
            )}
          </DropdownMenuGroup>
        </Fragment>
      )
    })
  const side = use(MenuSide)
  return (
    <DropdownMenu
      modal={false}
      open={open}
      onOpenChange={(next: boolean) => {
        if (next && opensOnRelease) return
        if (next) setPointed(null)
        setOpen(next)
      }}
    >
      <DropdownMenuTrigger
        ref={ofRow ? rightClick : ref}
        render={button}
        {...(opensOnRelease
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
        {...(pointed
          ? {
              anchor: {
                getBoundingClientRect: () => DOMRect.fromRect({ ...pointed, width: 0, height: 0 }),
              },
              align: 'start' as const,
              side: 'bottom' as const,
              sideOffset: 0,
            }
          : { align, side })}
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
