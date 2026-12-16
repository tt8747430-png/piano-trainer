import { mergeProps } from '@base-ui/react/merge-props'
import { useRender } from '@base-ui/react/use-render'
import type { VariantProps } from 'class-variance-authority'
import { cn } from '@/shared/lib'
import { buttonVariants } from './primitives/button'
import { ToolbarItem } from './primitives/toolbar'

export function ButtonLink({
  variant,
  size,
  className,
  render,
  ...props
}: useRender.ComponentProps<'a'> & VariantProps<typeof buttonVariants>) {
  const link = useRender({
    defaultTagName: 'a',
    render,
    props: mergeProps<'a'>({ className: cn(buttonVariants({ variant, size }), className) }, props),
  })
  return <ToolbarItem link>{link}</ToolbarItem>
}
