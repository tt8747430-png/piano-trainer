import { Toolbar as ToolbarPrimitive } from '@base-ui/react/toolbar'
import { createContext, use, type KeyboardEvent, type ReactElement, type ReactNode } from 'react'

const InToolbar = createContext(false)

const ITEM = '[data-toolbar-item]'

// A popup opened from a toolbar is portalled out of it, but React context still reaches it, so its
// own buttons would otherwise join the toolbar's arrow keys.
function OutsideToolbar({ children }: { children: ReactNode }) {
  return <InToolbar value={false}>{children}</InToolbar>
}

type ItemProps = {
  disabled?: boolean | undefined
  focusableWhenDisabled?: boolean | undefined
  nativeButton?: boolean | undefined
  'aria-pressed'?: boolean | 'true' | 'false' | 'mixed' | undefined
  'aria-current'?: boolean | string | undefined
}

const isOn = (value: unknown) => value === true || value === 'true'

// Each control a kit component renders goes through here, so it is one of the toolbar's own parts
// when it sits in a toolbar and stays as it is everywhere else.
function ToolbarItem({ link = false, children }: { link?: boolean; children: ReactElement }) {
  if (!use(InToolbar)) return children
  const props: ItemProps =
    typeof children.props === 'object' && children.props !== null ? children.props : {}
  const marks = {
    'data-toolbar-item': '',
    // Base UI starts the tab stop on the item marked active: the pressed or current one.
    ...(isOn(props['aria-pressed']) || isOn(props['aria-current'])
      ? { 'data-composite-item-active': '' }
      : {}),
  }
  return (
    <OutsideToolbar>
      {link ? (
        <ToolbarPrimitive.Link render={children} {...marks} />
      ) : (
        <ToolbarPrimitive.Button
          render={children}
          disabled={props.disabled === true}
          focusableWhenDisabled={props.focusableWhenDisabled === true}
          nativeButton={props.nativeButton !== false}
          {...marks}
        />
      )}
    </OutsideToolbar>
  )
}

const plain = (event: KeyboardEvent) =>
  !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey

function itemsOf(bar: HTMLElement): HTMLElement[] {
  return [...bar.querySelectorAll<HTMLElement>(ITEM)].filter(
    (item) =>
      item.closest('[role=toolbar]') === bar &&
      !item.matches(':disabled') &&
      item.checkVisibility(),
  )
}

function ToolbarRoot({
  vertical = false,
  onKeyDown,
  children,
  ...props
}: Omit<ToolbarPrimitive.Root.Props, 'orientation' | 'loopFocus' | 'onKeyDown'> & {
  vertical?: boolean
  onKeyDown?: ((event: KeyboardEvent<HTMLDivElement>) => void) | undefined
}) {
  const keys = (event: Parameters<NonNullable<ToolbarPrimitive.Root.Props['onKeyDown']>>[0]) => {
    onKeyDown?.(event)
    const bar = event.currentTarget
    const item = event.target instanceof Element ? event.target.closest<HTMLElement>(ITEM) : null
    // Base UI would step from its last item even when the key came from a control that uses
    // arrows itself, such as a slider, a radio group or a nested toolbar.
    if (event.defaultPrevented || !item || item.closest('[role=toolbar]') !== bar) {
      event.preventBaseUIHandler()
      return
    }
    if (!plain(event)) return
    const items = itemsOf(bar)
    const at = items.indexOf(item)
    // Base UI's toolbar has no Home and End, and a vertical one takes only the up and down arrows.
    const steps: Partial<Record<string, number>> = {
      Home: 0,
      End: items.length - 1,
      ...(vertical ? { ArrowRight: at + 1, ArrowLeft: at - 1 } : {}),
    }
    const to = steps[event.key]
    const next = to === undefined ? undefined : items[Math.max(0, Math.min(items.length - 1, to))]
    if (!next) return
    event.preventDefault()
    next.focus()
  }
  return (
    <InToolbar value>
      <ToolbarPrimitive.Root
        {...props}
        orientation={vertical ? 'vertical' : 'horizontal'}
        loopFocus={false}
        onKeyDown={keys}
      >
        {children}
      </ToolbarPrimitive.Root>
    </InToolbar>
  )
}

export { OutsideToolbar, ToolbarItem, ToolbarRoot }
