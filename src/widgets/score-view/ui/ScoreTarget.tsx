import type { ComponentProps } from 'react'
import { cn } from '@piano/ui/lib'
import type { TargetBox } from '../model/target-box'

export function ScoreTarget({
  name,
  box,
  drags = false,
  ring,
  band,
  className,
  ...button
}: Omit<ComponentProps<'button'>, 'style' | 'type' | 'children'> & {
  name: string
  box: TargetBox
  drags?: boolean
  ring?: TargetBox | undefined
  band?: string | undefined
}) {
  return (
    <button
      type="button"
      tabIndex={-1}
      aria-label={name}
      title={name}
      {...button}
      className={cn(
        'absolute z-30 cursor-pointer rounded-control transition-colors duration-quick hover:duration-0 ease-out hover:bg-foreground/5',
        drags && 'touch-none',
        ring && 'group outline-none focus-visible:outline-none',
        className,
      )}
      style={{ ...box, clipPath: band }}
    >
      {ring ? (
        <span
          aria-hidden
          className="pointer-events-none absolute rounded-inner group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-(--focus-ring)"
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
