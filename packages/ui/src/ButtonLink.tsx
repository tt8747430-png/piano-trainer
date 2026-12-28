import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { VariantProps } from 'class-variance-authority'
import type { LucideIcon } from 'lucide-react'
import { cn } from './lib/cn'
import { buttonVariants } from './primitives/button'
import { ToolbarItem } from './primitives/toolbar'

const WIDE = 'h-auto min-h-12.5 w-full py-2 text-center leading-snug text-balance whitespace-normal'

type Look = Pick<VariantProps<typeof buttonVariants>, 'variant'> & {
  size?: VariantProps<typeof buttonVariants>['size'] | 'wide'
}

interface IconOnly {
  icon: LucideIcon
  label: string
  size?: 'icon'
  children?: undefined
}

export function ButtonLink({
  variant,
  size,
  className,
  render,
  icon: Icon,
  label,
  children,
  ...props
}: useRender.ComponentProps<'a'> &
  ((IconOnly & Pick<Look, 'variant'>) | (Look & { icon?: undefined; label?: undefined }))) {
  const face = Icon
    ? { variant: variant ?? 'bar', size: 'icon' as const }
    : { variant, size: size === 'wide' ? ('lg' as const) : size }
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>(
      {
        className: cn(buttonVariants(face), size === 'wide' && WIDE, className),
        'aria-label': label,
        title: label,
        children: Icon ? <Icon aria-hidden /> : children,
      },
      props,
    ),
  })
  return <ToolbarItem link>{link}</ToolbarItem>
}
