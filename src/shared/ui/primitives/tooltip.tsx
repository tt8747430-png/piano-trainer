import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import { cn } from '@/shared/lib'
import { useLayerPadding } from '@/shared/lib/safe-area'
import { OWN_TIP_HOOK } from '../dom-hooks'

function TooltipProvider({
  delay = 400,
  timeout = 400,
  ...props
}: TooltipPrimitive.Provider.Props) {
  return (
    <TooltipPrimitive.Provider
      data-slot="tooltip-provider"
      delay={delay}
      timeout={timeout}
      {...props}
    />
  )
}

function Tooltip({ onOpenChange, ...props }: TooltipPrimitive.Root.Props) {
  return (
    <TooltipPrimitive.Root
      data-slot="tooltip"
      onOpenChange={(open, details) => {
        if (details.reason === 'escape-key') details.allowPropagation()
        onOpenChange?.(open, details)
      }}
      {...props}
    />
  )
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...OWN_TIP_HOOK.on()} {...props} />
}

function TooltipContent({
  className,
  side = 'top',
  sideOffset = 8,
  align = 'center',
  alignOffset = 0,
  children,
  ...props
}: TooltipPrimitive.Popup.Props &
  Pick<TooltipPrimitive.Positioner.Props, 'align' | 'alignOffset' | 'side' | 'sideOffset'>) {
  const padding = useLayerPadding()
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Positioner
        collisionPadding={padding}
        align={align}
        alignOffset={alignOffset}
        side={side}
        sideOffset={sideOffset}
        className="isolate z-layer"
      >
        <TooltipPrimitive.Popup
          data-slot="tooltip-content"
          className={cn(
            'z-layer inline-flex w-fit max-w-xs origin-(--transform-origin) items-center rounded-tile bg-foreground px-2 py-1 font-sans text-xs/4 font-medium text-background duration-quick data-closed:duration-quick ease-(--ease-out) motion-reduce:animate-none data-open:animate-in data-open:fade-in-0 data-open:zoom-in-[0.96] data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-[0.96]',
            className,
          )}
          {...props}
        >
          {children}
        </TooltipPrimitive.Popup>
      </TooltipPrimitive.Positioner>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider }
