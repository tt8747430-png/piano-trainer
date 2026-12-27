import { useNoteSpelling } from '../../lib/note-spelling'
import { Radio } from '@base-ui/react/radio'
import { RadioGroup } from '@base-ui/react/radio-group'
import {
  note,
  pitchClassOf,
  printedNote,
  sameNote,
  tonicSpelling,
  type SpelledNote,
} from '@piano/music'

const ROOTS: readonly SpelledNote[] = [
  note('C'),
  note('C', 1),
  note('D'),
  note('E', -1),
  note('E'),
  note('F'),
  note('F', 1),
  note('G'),
  note('A', -1),
  note('A'),
  note('B', -1),
  note('B'),
]

export function RootGrid({
  label,
  value,
  onChange,
  keyOf,
  chord = false,
}: {
  label: string
  value: SpelledNote
  onChange: (root: SpelledNote) => void
  keyOf?: 'major' | 'minor'
  chord?: boolean
}) {
  const spell = useNoteSpelling()
  const nameOf = chord ? printedNote : spell
  const roots =
    keyOf === undefined
      ? ROOTS.map((root) => (pitchClassOf(root) === pitchClassOf(value) ? value : root))
      : ROOTS.map((root) => tonicSpelling(pitchClassOf(root), keyOf === 'minor'))
  const chosen = roots.find((root) => pitchClassOf(root) === pitchClassOf(value)) ?? roots[0]
  return (
    <RadioGroup
      aria-label={label}
      value={chosen && printedNote(chosen)}
      onValueChange={(next) => {
        const root = roots.find((each) => printedNote(each) === next)
        if (root && !sameNote(root, value)) onChange(root)
      }}
      className="flex flex-col gap-2"
    >
      {[roots.slice(0, 6), roots.slice(6)].map((track, index) => (
        <div key={index} className="grid grid-cols-6 gap-0.5 rounded-card bg-muted p-0.75">
          {track.map((root) => (
            <Radio.Root
              key={printedNote(root)}
              value={printedNote(root)}
              className="inline-flex h-11 min-w-0 cursor-default items-center justify-center rounded-thumb text-lg font-medium text-foreground select-none focus-visible:-outline-offset-3 data-checked:bg-chosen-segment data-checked:font-bold data-checked:elevation-thumb"
            >
              {nameOf(root)}
            </Radio.Root>
          ))}
        </div>
      ))}
    </RadioGroup>
  )
}
