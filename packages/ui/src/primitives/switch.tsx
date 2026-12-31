import { Switch as SwitchPrimitive } from '@base-ui/react/switch'
import { Check } from 'lucide-react'
import { cn } from '../lib/cn'

function Switch({ className, ...props }: SwitchPrimitive.Root.Props) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      className={cn(
        'peer group/switch relative inline-flex h-[1.9375rem] w-[3.1875rem] shrink-0 items-center rounded-full px-0.5 transition-colors duration-quick hover:duration-0 ease-out group-has-[:focus-visible]/field-label:outline-none after:absolute after:-inset-x-3 after:-inset-y-2 aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-checked:bg-foreground data-unchecked:bg-input data-disabled:cursor-not-allowed data-disabled:opacity-50',
        className,
      )}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        className="pointer-events-none grid size-[1.6875rem] place-items-center rounded-full bg-paper group-data-checked/switch:bg-background transition-transform duration-quick ease-out data-checked:translate-x-[calc(1.5rem-var(--spacing))] data-unchecked:translate-x-0"
      >
        <Check
          aria-hidden
          className="size-4 text-foreground opacity-0 transition-opacity duration-quick group-data-checked/switch:opacity-100"
          strokeWidth={3}
        />
      </SwitchPrimitive.Thumb>
    </SwitchPrimitive.Root>
  )
}

export { Switch }
