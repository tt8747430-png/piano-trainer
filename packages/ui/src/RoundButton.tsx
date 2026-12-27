import type { LucideIcon } from 'lucide-react'
import type { ComponentProps } from 'react'
import { filled } from './filled'
import { Button } from './primitives/button'

export function RoundButton({
  label,
  icon: Icon,
  ...props
}: { label: string; icon: LucideIcon } & Omit<
  ComponentProps<typeof Button>,
  'children' | 'render' | 'nativeButton'
>) {
  return (
    <Button variant="bar" size="icon" aria-label={label} title={label} {...props}>
      <Icon aria-hidden className={filled(Icon)} />
    </Button>
  )
}
