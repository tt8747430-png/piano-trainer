import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib'
import { ToolbarItem } from './toolbar'

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-pill border border-transparent bg-clip-padding text-base font-bold whitespace-nowrap transition-colors duration-quick hover:duration-0 ease-out select-none disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:brightness-95',
        outline:
          'border-input bg-card text-foreground hover:bg-muted aria-expanded:bg-muted aria-expanded:text-foreground',
        secondary:
          'bg-secondary text-secondary-foreground hover:brightness-97 aria-expanded:brightness-97',
        ghost:
          'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground',
        destructive:
          'border-destructive bg-card text-destructive hover:bg-destructive/10 focus-visible:outline-destructive',
        quiet: 'bg-muted text-foreground hover:brightness-97',
        soft: 'border-input bg-card text-foreground hover:bg-muted aria-expanded:bg-muted',
        surface:
          'rounded-pill border-input bg-card text-foreground hover:bg-muted aria-expanded:bg-muted',
        bar: 'glass max-lg:in-screen-bar:bg-transparent max-lg:in-screen-bar:shadow-none max-lg:in-screen-bar:backdrop-filter-none max-lg:in-screen-bar:active:bg-muted rounded-pill border-0 text-subhead large-text:text-[4.5vw] font-semibold text-foreground hover:brightness-97 aria-expanded:brightness-97 aria-pressed:bg-chosen [&_svg:not([class*=size-])]:size-5.5',
        link: 'rounded-none text-base font-semibold text-link underline-offset-4 hover:underline',
        tool: 'rounded-pill font-semibold text-foreground hover:bg-muted aria-expanded:bg-muted aria-pressed:bg-chosen',
      },
      size: {
        default:
          'h-11 gap-2 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4',
        lg: 'h-12.5 gap-2 px-5 text-base large-text:button-wraps has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4',
        icon: "size-11 [&_svg:not([class*='size-'])]:size-5",
        'icon-lg': "size-12 [&_svg:not([class*='size-'])]:size-5",
      },
    },
    compoundVariants: [
      { variant: 'bar', size: 'icon', class: 'bar-round' },
      { variant: 'bar', size: 'default', class: 'px-4' },
    ],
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
