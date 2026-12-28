import { cn } from '../../lib/cn'
import { SLOT_HOOK } from '../../lib/dom-hooks'
import { MARK_CLASS, type ScoreMark } from './selection'

const SLOT = {
  chosen: 'notes-chosen',
  caret: 'caret',
  loop: 'loop',
  changed: 'changed',
  weak: 'weak',
} as const

export function ScoreMarks({ marks }: { marks: readonly ScoreMark[] }) {
  return marks.map(({ kind, box }, index) => (
    <div
      key={`${kind} ${index}`}
      aria-hidden
      {...SLOT_HOOK.on(SLOT[kind])}
      className={cn(
        'pointer-events-none absolute z-0 transition-[left,width] duration-quick ease-out motion-reduce:transition-none',
        MARK_CLASS[kind],
      )}
      style={{ ...box }}
    />
  ))
}
