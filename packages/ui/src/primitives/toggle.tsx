import { Toggle as TogglePrimitive } from '@base-ui/react/toggle'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'

const toggleVariants = cva(
  "group/toggle inline-flex shrink-0 items-center justify-center border border-border bg-card text-subhead font-semibold whitespace-nowrap text-foreground select-none choice aria-pressed:border-chosen-edge disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-5",
  {
    variants: {
      size: {
        default: 'h-11 min-w-11 gap-2 rounded-control px-4',
        icon: 'size-11 rounded-control',
        tile: 'min-h-18 w-full flex-col gap-1.5 rounded-control px-2 py-2.5 text-sm leading-tight font-medium whitespace-normal text-muted-foreground aria-pressed:text-foreground',
      },
    },
    defaultVariants: { size: 'default' },
  },
)

function Toggle({
  className,
  size = 'default',
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle"
      className={cn(toggleVariants({ size, className }))}
      {...props}
    />
  )
}

export { Toggle }
