import type { CSSProperties } from 'react'
import { cn } from '@piano/ui/lib'

export function ChosenFrame({ style }: { style: CSSProperties }) {
  return (
    <span
      aria-hidden
      data-slot="chosen-frame"
      className="pointer-events-none absolute z-20 rounded-inner ring-[1.5px] ring-ring"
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
        'pointer-events-none absolute z-20 border-dashed border-ring',
        along === 'row' ? 'inset-x-0 border-t' : 'border-l',
      )}
      style={style}
    />
  )
}
