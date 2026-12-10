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

export const reaching = (box: TargetBox, least: number): TargetBox => {
  const width = Math.max(box.width, least)
  const height = Math.max(box.height, least)
  return {
    left: box.left - (width - box.width) / 2,
    top: box.top - (height - box.height) / 2,
    width,
    height,
  }
}

export function ScoreTarget({
  name,
  box,
  drags = false,
  ring,
  className,
  ...button
}: Omit<ComponentProps<'button'>, 'style' | 'type' | 'children'> & {
  name: string
  box: TargetBox
  drags?: boolean
  ring?: TargetBox | undefined
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={name}
      title={name}
      {...button}
      className={cn(
        'absolute z-30 cursor-pointer rounded-control transition-colors duration-150 hover:duration-0 ease-out hover:bg-foreground/5',
        drags && 'touch-none',
        ring && 'group outline-none focus-visible:outline-none',
        className,
      )}
      style={{ ...box }}
    >
      {ring ? (
        <span
          aria-hidden
          className="pointer-events-none absolute rounded-[3px] group-focus-visible:outline-3 group-focus-visible:outline-offset-2 group-focus-visible:outline-ring"
          style={{
            left: ring.left - box.left,
            top: ring.top - box.top,
            width: ring.width,
            height: ring.height,
          }}
        />
      ) : null}
    </button>
  )
}
