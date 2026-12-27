import type { KeyboardEvent } from 'react'
import { cn } from '../../lib/cn'
import { dataHook } from '../../lib/data-hook'
import { elementsIn } from '../../lib/elements'
import { usualName } from './usual-name'
import {
  note,
  PITCH_CLASSES,
  pitchClassOf,
  printedNote,
  sameNote,
  type NoteSpeller,
  type SpelledNote,
} from '@piano/music'
import type { PickerStart } from '../../picker-start'

const BLACK: ReadonlyMap<number, readonly [SpelledNote, SpelledNote]> = new Map([
  [1, [note('C', 1), note('D', -1)]],
  [3, [note('D', 1), note('E', -1)]],
  [6, [note('F', 1), note('G', -1)]],
  [8, [note('G', 1), note('A', -1)]],
  [10, [note('A', 1), note('B', -1)]],
])

const SHORT_NAME = 3
const CELL_HOOK = dataHook<number>('cell')
const HALF_HOOK = dataHook<number>('half')

function moveFocus(event: KeyboardEvent<HTMLDivElement>, columns: number) {
  const choices = elementsIn(event.currentTarget, '[role="radio"]', HTMLElement)
  const at = choices.findIndex((choice) => choice === document.activeElement)
  if (at < 0) return
  const current = choices[at]
  const cell = Number(CELL_HOOK.read(current))
  const half = Number(HALF_HOOK.read(current))
  const inCell = (target: number) => {
    const halves = choices.filter((choice) => Number(CELL_HOOK.read(choice)) === target)
    return halves[Math.min(half, halves.length - 1)]
  }
  const next = {
    ArrowRight: choices[Math.min(choices.length - 1, at + 1)],
    ArrowLeft: choices[Math.max(0, at - 1)],
    ArrowDown: cell + columns < 12 ? inCell(cell + columns) : undefined,
    ArrowUp: cell - columns >= 0 ? inCell(cell - columns) : undefined,
    Home: choices[0],
    End: choices[choices.length - 1],
  }[event.key]
  if (!(event.key in { ArrowRight: 1, ArrowLeft: 1, ArrowDown: 1, ArrowUp: 1, Home: 1, End: 1 }))
    return
  event.preventDefault()
  next?.focus()
}

export function OctaveGrid({
  label,
  split,
  value,
  onChoose,
  nameOf,
  start,
}: {
  label: string
  split: boolean
  value: SpelledNote
  onChoose: (spelled: SpelledNote) => void
  nameOf: NoteSpeller
  start?: PickerStart
}) {
  const cells = PITCH_CLASSES.map((pc) => {
    const black = BLACK.get(pc)
    return { pc, black: black !== undefined, spellings: split && black ? black : [usualName(pc)] }
  })
  const all = cells.flatMap((cell) => cell.spellings)
  const shown =
    all.find((each) => split && sameNote(each, value)) ??
    all.find((each) => pitchClassOf(each) === pitchClassOf(value))
  const isChosen = (spelled: SpelledNote) => spelled === shown
  const columns = all.every((each) => nameOf(each).length < SHORT_NAME) ? 4 : 3
  const tabStop = all.find(isChosen) ?? all[0]
  return (
    <div
      role="radiogroup"
      aria-label={label}
      onKeyDown={(event) => moveFocus(event, columns)}
      className={cn('grid gap-1.5', columns === 4 ? 'grid-cols-4' : 'grid-cols-3')}
    >
      {cells.map(({ pc, black, spellings }) => (
        <div
          key={pc}
          className={cn(
            'flex min-h-13 overflow-hidden rounded-control border',
            black
              ? 'divide-x divide-on-key-black/25 border-key-black bg-key-black text-on-key-black dark:border-input'
              : 'border-input bg-key-white text-on-key-white',
          )}
        >
          {spellings.map((spelled, half) => {
            const on = isChosen(spelled)
            return (
              <button
                key={printedNote(spelled)}
                {...(spelled === tabStop ? start : {})}
                type="button"
                role="radio"
                aria-checked={on}
                tabIndex={spelled === tabStop ? 0 : -1}
                {...CELL_HOOK.on(pc)}
                {...HALF_HOOK.on(half)}
                onClick={() => onChoose(spelled)}
                className={cn(
                  'flex min-w-0 flex-1 items-center justify-center font-semibold whitespace-nowrap transition-colors duration-quick hover:duration-0 select-none focus-visible:-outline-offset-3',
                  spellings.length === 1 ? 'text-base' : columns === 4 ? 'text-sm' : 'text-xs',
                  on
                    ? 'bg-primary text-primary-foreground'
                    : black
                      ? 'hover:bg-on-key-black/15'
                      : 'hover:bg-on-key-white/8',
                )}
              >
                {nameOf(spelled)}
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}
