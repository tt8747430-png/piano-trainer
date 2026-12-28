import { Toolbar as ToolbarPrimitive } from '@base-ui/react/toolbar'
import {
  createContext,
  use,
  useRef,
  type FocusEvent,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react'
import { ButtonPlaceContext } from '../button-place'
import { closestOf, elementsIn } from '../lib/elements'
import { dataHook } from '../lib/data-hook'

const InToolbar = createContext(false)

const ITEM_HOOK = dataHook('toolbar-item')
const ON_HOOK = dataHook('toolbar-on')

function OutsideToolbar({ children }: { children: ReactNode }) {
  return (
    <InToolbar value={false}>
      <ButtonPlaceContext value="page">{children}</ButtonPlaceContext>
    </InToolbar>
  )
}

interface ItemProps {
  disabled?: boolean | undefined
  focusableWhenDisabled?: boolean | undefined
  nativeButton?: boolean | undefined
  'aria-pressed'?: boolean | 'true' | 'false' | 'mixed' | undefined
  'aria-current'?: boolean | string | undefined
}

const isOn = (value: unknown) => value === true || value === 'true'

function ToolbarItem({ link = false, children }: { link?: boolean; children: ReactElement }) {
  if (!use(InToolbar)) return children
  const props: ItemProps =
    typeof children.props === 'object' && children.props !== null ? children.props : {}
  const marks = {
    ...ITEM_HOOK.on(),
    ...ON_HOOK.when(isOn(props['aria-pressed']) || isOn(props['aria-current'])),
  }
  return (
    <InToolbar value={false}>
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
    </InToolbar>
  )
}

const plain = (event: KeyboardEvent) =>
  !event.altKey && !event.ctrlKey && !event.metaKey && !event.shiftKey

function itemsOf(bar: HTMLElement): HTMLElement[] {
  return elementsIn(bar, ITEM_HOOK.any, HTMLElement).filter(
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
}: Omit<
  ToolbarPrimitive.Root.Props,
  'orientation' | 'loopFocus' | 'onKeyDown' | 'onFocusCapture'
> & {
  vertical?: boolean
  onKeyDown?: ((event: KeyboardEvent<HTMLDivElement>) => void) | undefined
}) {
  const inItsPopup = useRef(false)
  const enterOnTheKeyThatIsOn = (event: FocusEvent<HTMLDivElement>) => {
    const bar = event.currentTarget
    const from = event.relatedTarget
    const backFromItsPopup = inItsPopup.current
    inItsPopup.current = !bar.contains(event.target)
    if (inItsPopup.current || backFromItsPopup) return
    if (from instanceof Node && bar.contains(from)) return
    if (!(event.target instanceof HTMLElement) || !event.target.matches(':focus-visible')) return
    const on = itemsOf(bar).find((item) => item.matches(ON_HOOK.any))
    if (!on || on === event.target) return
    event.stopPropagation()
    on.focus()
  }
  const keys = (event: Parameters<NonNullable<ToolbarPrimitive.Root.Props['onKeyDown']>>[0]) => {
    onKeyDown?.(event)
    const bar = event.currentTarget
    const item =
      event.target instanceof Element ? closestOf(event.target, ITEM_HOOK.any, HTMLElement) : null
    const fromAControlWithItsOwnArrows =
      event.defaultPrevented || !item || item.closest('[role=toolbar]') !== bar
    if (fromAControlWithItsOwnArrows) {
      event.preventBaseUIHandler()
      return
    }
    if (!plain(event)) return
    const items = itemsOf(bar)
    const at = items.indexOf(item)
    const stepsBaseUiLacks: Partial<Record<string, number>> = {
      Home: 0,
      End: items.length - 1,
      ...(vertical ? { ArrowRight: at + 1, ArrowLeft: at - 1 } : {}),
    }
    const to = stepsBaseUiLacks[event.key]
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
        onFocusCapture={enterOnTheKeyThatIsOn}
      >
        {children}
      </ToolbarPrimitive.Root>
    </InToolbar>
  )
}

export { OutsideToolbar, ToolbarItem, ToolbarRoot }
