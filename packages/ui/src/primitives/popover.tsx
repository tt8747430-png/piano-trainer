import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from '../lib/cn'
import {
  FIVE_ROWS_DECIDE_THE_SIDE,
  LAYER_MOTION,
  SCROLLS_INSIDE,
  startAtChosen,
} from '../lib/menu-look'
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
              LAYER_MOTION,
              'z-layer flex w-72 max-w-(--available-width) flex-col gap-3 layer p-4 text-sm outline-hidden',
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

export { Popover, PopoverContent, PopoverTrigger }
