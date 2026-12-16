import { Popover as PopoverPrimitive } from '@base-ui/react/popover'
import { cn } from '@/shared/lib'
import { useLayerPadding } from '@/shared/lib/safe-area'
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
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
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
          {...(collisionAvoidance ? { collisionAvoidance } : {})}
          align={align}
          alignOffset={alignOffset}
          side={side}
          sideOffset={sideOffset}
          className="isolate z-layer"
        >
          <PopoverPrimitive.Popup
            data-slot="popover-content"
            className={cn(
              'z-layer flex w-72 max-w-(--available-width) origin-(--transform-origin) flex-col gap-3 rounded-menu bg-background p-4 text-sm text-popover-foreground layer-shadow outline-hidden duration-quick data-closed:duration-quick ease-(--ease-out) motion-reduce:animate-none data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-left-2 data-[side=inline-start]:slide-in-from-right-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.96] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.96]',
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
      className={cn('font-medium', className)}
      {...props}
    />
  )
}

export { Popover, PopoverContent, PopoverTitle, PopoverTrigger }
