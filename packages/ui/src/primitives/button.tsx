import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../lib/cn'
import { ToolbarItem } from './toolbar'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center rounded-control border border-transparent text-sm font-semibold whitespace-nowrap transition-colors duration-quick ease-out select-none hover:duration-0 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4.5",
  {
    variants: {
      variant: {
        default:
          'pressable bg-primary text-primary-foreground lip-primary hover:bg-primary-hover aria-expanded:bg-primary-hover',
        secondary:
          'pressable bg-secondary text-secondary-foreground lip-secondary hover:bg-secondary-hover aria-expanded:bg-secondary-hover',
        outline:
          'pressable border-border bg-card text-foreground lip-outline hover:bg-muted aria-expanded:bg-muted',
        destructive:
          'pressable bg-destructive text-destructive-foreground lip-destructive hover:bg-destructive-hover focus-visible:outline-destructive',
        quiet:
          'bg-muted text-foreground hover:bg-muted-strong active:bg-muted-strong aria-expanded:bg-muted-strong',
        ghost: 'text-foreground hover:bg-muted active:bg-muted-strong aria-expanded:bg-muted',
        bar: 'border-border bg-card font-semibold text-foreground hover:bg-muted active:bg-muted-strong large-text:text-[4.5vw] max-lg:in-screen-bar:border-transparent max-lg:in-screen-bar:bg-transparent aria-expanded:bg-muted aria-pressed:border-transparent aria-pressed:bg-chosen aria-pressed:text-chosen-foreground aria-pressed:ring-2 aria-pressed:ring-chosen-edge aria-pressed:ring-inset [&_svg:not([class*=size-])]:size-5.5',
        tool: 'text-foreground hover:bg-muted active:bg-muted-strong aria-expanded:bg-muted aria-pressed:bg-chosen aria-pressed:text-chosen-foreground aria-pressed:ring-2 aria-pressed:ring-chosen-edge aria-pressed:ring-inset',
        link: 'rounded-inner font-medium text-link underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-11 gap-2 px-4',
        lg: 'h-12 gap-2 px-6 text-base large-text:button-wraps',
        icon: "size-11 [&_svg:not([class*='size-'])]:size-5",
        'icon-lg': "size-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    compoundVariants: [{ variant: 'bar', size: 'icon', class: 'bar-round' }],
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ToolbarItem>
      <ButtonPrimitive
        data-slot="button"
        data-variant={variant}
        className={cn(buttonVariants({ variant, size, className }))}
        {...props}
      />
    </ToolbarItem>
  )
}

export { Button, buttonVariants }
