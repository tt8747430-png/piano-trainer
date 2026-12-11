import { useRef, type ComponentProps } from 'react'
import { useRovingFocus } from '@/shared/lib'

export function Toolbar({
  label,
  vertical = false,
  ...props
}: Omit<ComponentProps<'div'>, 'role' | 'aria-label' | 'onFocus' | 'onKeyDown'> & {
  label: string
  vertical?: boolean
}) {
  const row = useRef<HTMLDivElement>(null)
  const roving = useRovingFocus(row, vertical)
  return (
    <div
      {...props}
      ref={row}
      role="toolbar"
      aria-label={label}
      aria-orientation={vertical ? 'vertical' : 'horizontal'}
      onFocus={roving.onFocus}
      onKeyDown={roving.onKeyDown}
    />
  )
}
