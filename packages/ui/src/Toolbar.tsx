import type { ComponentProps } from 'react'
import { cn } from './lib/cn'
import { ToolbarRoot } from './primitives/toolbar'

export { ToolbarItem } from './primitives/toolbar'

export function Toolbar({
  label,
  ...props
}: Omit<ComponentProps<typeof ToolbarRoot>, 'role' | 'aria-label'> & {
  label: string
}) {
  return <ToolbarRoot {...props} aria-label={label} />
}

export function ToolSeparator({ className }: { className?: string }) {
  return <span aria-hidden className={cn('mx-1 h-6 w-px shrink-0 bg-border', className)} />
}
