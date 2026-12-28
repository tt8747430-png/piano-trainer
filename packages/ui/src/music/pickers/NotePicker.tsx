import type { ReactElement, ReactNode } from 'react'
import {
  note,
  pitchClassOf,
  printedNote,
  sameNote,
  tonicSpelling,
  type SpelledNote,
} from '@piano/music'
import { Choice } from '../../Choice'
import { useNoteSpelling } from '../../lib/note-spelling'
import { Picker } from '../../Picker'
import { OctaveGrid } from './OctaveGrid'

const SAME = {
  both: sameNote,
  usual: (one: SpelledNote, other: SpelledNote) => pitchClassOf(one) === pitchClassOf(other),
} as const

const TWELVE: readonly SpelledNote[] = [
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

function OpenNotes({
  label,
  value,
  onChange,
  keyOf,
  nameOf,
}: {
  label: string
  value: SpelledNote
  onChange: (spelled: SpelledNote) => void
  keyOf: 'major' | 'minor' | undefined
  nameOf: (spelled: SpelledNote) => string
}) {
  const isValue = (each: SpelledNote) => pitchClassOf(each) === pitchClassOf(value)
  const notes = TWELVE.map((each) =>
    keyOf !== undefined
      ? tonicSpelling(pitchClassOf(each), keyOf === 'minor')
      : isValue(each)
        ? value
        : each,
  )
  const chosen = notes.find(isValue)
  return (
    <Choice
      look="tiles"
      columns={6}
      label={label}
      value={chosen ? printedNote(chosen) : null}
      options={notes.map((each) => ({ value: printedNote(each), label: nameOf(each) }))}
      onChange={(name) => {
        const spelled = notes.find((each) => printedNote(each) === name)
        if (spelled && !sameNote(spelled, value)) onChange(spelled)
      }}
    />
  )
}

export function NotePicker({
  label,
  value,
  onChange,
  spellings = 'both',
  naming = 'note',
  look = 'field',
  keyOf,
  name,
  trigger,
  className,
}: {
  label: string
  value: SpelledNote
  onChange: (spelled: SpelledNote) => void
  spellings?: keyof typeof SAME
  naming?: 'note' | 'chord'
  look?: 'field' | 'bare' | 'title' | 'open'
  keyOf?: 'major' | 'minor'
  name?: (spelled: SpelledNote) => ReactNode
  trigger?: ReactElement
  className?: string
}) {
  const spell = useNoteSpelling()
  const nameOf = naming === 'chord' ? printedNote : spell
  if (look === 'open')
    return (
      <OpenNotes label={label} value={value} onChange={onChange} keyOf={keyOf} nameOf={nameOf} />
    )
  const face = (name ?? nameOf)(value)
  return (
    <Picker
      label={label}
      face={face}
      spoken={typeof face === 'string' ? face : nameOf(value)}
      look={look}
      trigger={trigger}
      className={className}
    >
      {({ close, start }) => (
        <OctaveGrid
          label={label}
          split={spellings === 'both'}
          nameOf={nameOf}
          value={value}
          start={start}
          onChoose={(spelled) => {
            close()
            if (!SAME[spellings](spelled, value)) onChange(spelled)
          }}
        />
      )}
    </Picker>
  )
}
