import * as React from 'react'
import { Menu as MenuPrimitive } from '@base-ui/react/menu'
import { cn } from '../lib/cn'
import {
  FIVE_ROWS_DECIDE_THE_SIDE,
  LAYER_MOTION,
  MENU_LABEL,
  MENU_ROW,
  MENU_ROW_FACE,
  MENU_TICK,
  SCROLLS_INSIDE,
  startAtChosen,
} from '../lib/menu-look'
import { useLayerPadding } from '../lib/safe-area'
import { ChevronRightIcon, CheckIcon } from 'lucide-react'
import { OutsideToolbar, ToolbarItem } from './toolbar'

const ROW = cn(MENU_ROW, "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5")

function DropdownMenu({ ...props }: MenuPrimitive.Root.Props) {
  return <MenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}

function DropdownMenuTrigger({ ...props }: MenuPrimitive.Trigger.Props) {
  return (
    <ToolbarItem>
      <MenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
    </ToolbarItem>
  )
}

function DropdownMenuContent({
  align = 'start',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 4,
  anchor,
  collisionAvoidance,
  className,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset' | 'anchor' | 'collisionAvoidance'
  >) {
  const padding = useLayerPadding()
  return (
    <MenuPrimitive.Portal>
      <OutsideToolbar>
        <MenuPrimitive.Positioner
          collisionPadding={padding}
          className={cn(
            'isolate z-layer outline-none',
            (side === 'bottom' || side === 'top') && FIVE_ROWS_DECIDE_THE_SIDE,
          )}
          align={align}
          alignOffset={alignOffset}
          side={side}
          sideOffset={sideOffset}
          anchor={anchor}
          collisionAvoidance={collisionAvoidance}
        >
          <MenuPrimitive.Popup
            ref={startAtChosen}
            data-slot="dropdown-menu-content"
            className={cn(
              LAYER_MOTION,
              SCROLLS_INSIDE,
              'z-layer w-max max-w-[min(24rem,var(--available-width))] min-w-48 layer p-1 outline-none data-closed:overflow-hidden',
              className,
            )}
            {...props}
          />
        </MenuPrimitive.Positioner>
      </OutsideToolbar>
    </MenuPrimitive.Portal>
  )
}

function DropdownMenuGroup({ ...props }: MenuPrimitive.Group.Props) {
  return <MenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}

function DropdownMenuLabel({ className, ...props }: MenuPrimitive.GroupLabel.Props) {
  return (
    <MenuPrimitive.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn(MENU_LABEL, className)}
      {...props}
    />
  )
}

function DropdownMenuItem({
  className,
  variant = 'default',
  ...props
}: MenuPrimitive.Item.Props & {
  variant?: 'default' | 'destructive'
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={cn(ROW, 'data-[variant=destructive]:text-destructive-text', className)}
      {...props}
    />
  )
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuSubTrigger({
  className,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      className={cn(ROW, className)}
      {...props}
    >
      <span className={MENU_ROW_FACE}>{children}</span>
      <ChevronRightIcon aria-hidden className="size-4" />
    </MenuPrimitive.SubmenuTrigger>
  )
}

function DropdownMenuSubContent({
  alignOffset = -4,
  side = 'right',
  sideOffset = 0,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent alignOffset={alignOffset} side={side} sideOffset={sideOffset} {...props} />
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  ...props
}: MenuPrimitive.CheckboxItem.Props) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      className={cn(ROW, className)}
      checked={checked}
      {...props}
    >
      <span className={MENU_ROW_FACE}>{children}</span>
      <MenuPrimitive.CheckboxItemIndicator
        keepMounted
        className={cn(MENU_TICK, 'data-unchecked:invisible')}
      >
        <CheckIcon aria-hidden />
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioGroup({ ...props }: MenuPrimitive.RadioGroup.Props) {
  return <MenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}

function DropdownMenuRadioItem({ className, children, ...props }: MenuPrimitive.RadioItem.Props) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      className={cn(ROW, 'aria-checked:bg-chosen aria-checked:text-chosen-foreground', className)}
      {...props}
    >
      <span className={MENU_ROW_FACE}>{children}</span>
      <MenuPrimitive.RadioItemIndicator
        keepMounted
        className={cn(MENU_TICK, 'data-unchecked:invisible')}
      >
        <CheckIcon aria-hidden />
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  )
}

function DropdownMenuSeparator({ className, ...props }: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn('mx-3 my-1 h-px bg-border', className)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, ...props }: React.ComponentProps<'span'>) {
  return (
    <span
      data-slot="dropdown-menu-shortcut"
      className={cn('ms-auto shrink-0 text-xs text-muted-foreground', className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
