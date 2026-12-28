import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { cn } from '../lib/cn'

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer group/switch relative inline-flex h-[1.9375rem] w-[3.1875rem] shrink-0 items-center rounded-full px-0.5 transition-colors duration-quick hover:duration-0 ease-out group-has-[:focus-visible]/field-label:outline-none after:absolute after:-inset-x-3 after:-inset-y-2 aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-checked:bg-chosen-solid data-unchecked:bg-control-off data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none block size-[1.6875rem] rounded-full bg-thumb elevation-thumb transition-transform duration-quick ease-out data-checked:translate-x-[calc(1.5rem-var(--spacing))] data-unchecked:translate-x-0"
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
