import { cn } from '../../lib/cn'
import { SLOT_HOOK } from '../../lib/dom-hooks'
import { MARK_CLASS, type MarkBox, type MarkKind } from './selection'

export function ScoreMark({
  kind,
  box,
  slot,
}: {
  kind: MarkKind
  box: MarkBox
  slot?: 'washed' | 'notes-chosen' | 'loop' | 'caret'
}) {
  return (
    <div
      aria-hidden
      {...(slot ? SLOT_HOOK.on(slot) : {})}
      data-mark={kind}
      className={cn(
        'pointer-events-none absolute z-0 transition-[left,width] duration-quick ease-out motion-reduce:transition-none',
        MARK_CLASS[kind],
      )}
      style={{ ...box }}
    />
  )
}
