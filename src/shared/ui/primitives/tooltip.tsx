import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip'
import { cn } from '@/shared/lib'
import { useLayerPadding } from '@/shared/lib/safe-area'
import { OWN_TIP_HOOK } from '../dom-hooks'

function TooltipProvider({
  delay = 100,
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
            'z-layer inline-flex w-fit max-w-xs items-center rounded-tile bg-foreground px-2 py-1 font-sans text-xs/4 font-medium text-background transition-opacity duration-100 ease-out data-starting-style:opacity-0 data-ending-style:opacity-0 data-instant:transition-none',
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
