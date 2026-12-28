import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from '../lib/cn'
import { FIVE_ROWS_DECIDE_THE_SIDE, SCROLLS_INSIDE, startAtChosen } from '../lib/menu-room'
import { useLayerPadding } from '../lib/safe-area'
import { OutsideToolbar, ToolbarItem } from './toolbar'

function Popover({ ...props }: PopoverPrimitive.Root.Props) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}

function PopoverTrigger({ ...props }: PopoverPrimitive.Trigger.Props) {
  return (
    <ToolbarItem>
      <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
    </ToolbarItem>
  )
}

function PopoverContent({
  className,
  align = 'center',
  alignOffset = 0,
  side = 'bottom',
  sideOffset = 4,
  anchor,
  collisionAvoidance,
  list = false,
  ...props
}: PopoverPrimitive.Popup.Props & { list?: boolean } & Pick<
    PopoverPrimitive.Positioner.Props,
    'align' | 'alignOffset' | 'side' | 'sideOffset' | 'anchor' | 'collisionAvoidance'
  >) {
  const padding = useLayerPadding()
  return (
    <PopoverPrimitive.Portal>
      <OutsideToolbar>
        <PopoverPrimitive.Positioner
          collisionPadding={padding}
          anchor={anchor}
          {...(collisionAvoidance
            ? { collisionAvoidance }
            : list
              ? { collisionAvoidance: { fallbackAxisSide: 'none' } }
              : {})}
          align={align}
          alignOffset={alignOffset}
          side={side}
          sideOffset={sideOffset}
          className={cn('isolate z-layer', list && FIVE_ROWS_DECIDE_THE_SIDE)}
        >
          <PopoverPrimitive.Popup
            {...(list ? { ref: startAtChosen } : {})}
            data-slot="popover-content"
            className={cn(
              'z-layer flex w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-3 rounded-card bg-popover p-4 text-sm text-foreground layer-shadow outline-hidden duration-quick data-closed:duration-press ease-(--ease-out) motion-reduce:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.97] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.97]',
              list && SCROLLS_INSIDE,
              className,
            )}
            {...props}
          />
        </PopoverPrimitive.Positioner>
      </OutsideToolbar>
    </PopoverPrimitive.Portal>
  )
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn('text-base font-semibold', className)}
      {...props}
    />
  )
}

export { Popover, PopoverContent, PopoverTitle, PopoverTrigger }
