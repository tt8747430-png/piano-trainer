import type { Ref } from 'react'
import { cn } from '@/shared/lib'
import { MARK_CLASS, type MarkBox, type MarkKind } from './selection'

export function ScoreMark({
  kind,
  box,
  slot,
  ref,
}: {
  kind: MarkKind
  box: MarkBox
  slot?: string
  ref?: Ref<HTMLDivElement>
}) {
  return (
    <div
      ref={ref}
      aria-hidden
      data-slot={slot}
      data-mark={kind}
      className={cn(
        'pointer-events-none absolute z-0 transition-[left,width] duration-quick ease-out motion-reduce:transition-none',
        MARK_CLASS[kind],
      )}
      style={{ ...box }}
    />
  )
}
