import type { CSSProperties } from 'react'
import { cn } from '@piano/ui/lib'

export function ChosenFrame({ style }: { style: CSSProperties }) {
  return (
    <span
      aria-hidden
      data-slot="chosen-frame"
      className="pointer-events-none absolute z-score-zone rounded-inner ring-[1.5px] ring-chosen-edge"
      style={style}
    />
  )
}

export function GuideLine({ along, style }: { along: 'row' | 'column'; style: CSSProperties }) {
  return (
    <span
      aria-hidden
      data-slot="drag-guide"
      className={cn(
        'pointer-events-none absolute z-score-zone border-dashed border-chosen-edge',
        along === 'row' ? 'inset-x-0 border-t' : 'border-l',
      )}
      style={style}
    />
  )
}
