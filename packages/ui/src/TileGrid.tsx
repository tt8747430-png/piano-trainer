import type { ComponentProps } from 'react'
import { ButtonPlaceContext } from './button-place'
import { cn } from './lib/cn'

export function TileGrid({
  label,
  className,
  children,
  ...props
}: Omit<ComponentProps<'div'>, 'role' | 'aria-label'> & { label?: string | undefined }) {
  return (
    <div
      role={label === undefined ? undefined : 'group'}
      aria-label={label}
      {...props}
      className={cn(
        'fills-last-row grid gap-0.5 rounded-control bg-muted p-1 empty:hidden',
        className,
      )}
    >
      <ButtonPlaceContext value="tile">{children}</ButtonPlaceContext>
    </div>
  )
}
