import type { ComponentProps } from 'react'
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
