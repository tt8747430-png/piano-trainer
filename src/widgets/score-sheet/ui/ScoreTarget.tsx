import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib'

export interface TargetBox {
  readonly left: number
  readonly top: number
  readonly width: number
  readonly height: number
}

export const around = (
  edges: {
    readonly left: number
    readonly top: number
    readonly right: number
    readonly bottom: number
  },
  reach = 0,
): TargetBox => ({
  left: edges.left - reach,
  top: edges.top - reach,
  width: edges.right - edges.left + 2 * reach,
  height: edges.bottom - edges.top + 2 * reach,
})

export function ScoreTarget({
  name,
  box,
  drags = false,
  className,
  ...button
}: Omit<ComponentProps<'button'>, 'style' | 'type' | 'children'> & {
  name: string
  box: TargetBox
  drags?: boolean
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={name}
      title={name}
      {...button}
      className={cn(
        'absolute z-30 cursor-pointer rounded-control transition-colors duration-200 ease-out hover:bg-foreground/5',
        drags && 'touch-none',
        className,
      )}
      style={{ ...box }}
    />
  )
}
