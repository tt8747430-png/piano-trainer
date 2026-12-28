import type { ReactElement, ReactNode } from 'react'
import { pitchClassOf, printedNote, sameNote, type SpelledNote } from '@piano/music'
import { useNoteSpelling } from '../../lib/note-spelling'
import { Picker } from '../../Picker'
import { OctaveGrid } from './OctaveGrid'

const SAME = {
  both: sameNote,
  usual: (one: SpelledNote, other: SpelledNote) => pitchClassOf(one) === pitchClassOf(other),
} as const

export function NotePicker({
  label,
  value,
  onChange,
  spellings = 'both',
  naming = 'note',
  look = 'field',
  name,
  trigger,
  className,
}: {
  label: string
  value: SpelledNote
  onChange: (spelled: SpelledNote) => void
  spellings?: keyof typeof SAME
  naming?: 'note' | 'chord'
  look?: 'field' | 'bare' | 'title'
  name?: (spelled: SpelledNote) => ReactNode
  trigger?: ReactElement
  className?: string
}) {
  const spell = useNoteSpelling()
  const nameOf = naming === 'chord' ? printedNote : spell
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
