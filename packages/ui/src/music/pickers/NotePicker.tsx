import { useNoteSpelling } from '../../lib/note-spelling'
import type { ReactNode } from 'react'
import { printedNote, sameNote, type SpelledNote } from '@piano/music'
import { OctaveGrid } from './OctaveGrid'
import { Picker } from '../../Picker'

export function NotePicker({
  label,
  value,
  onChange,
  name,
  chord = false,
  bare,
  title,
  className,
}: {
  label: string
  value: SpelledNote
  onChange: (spelled: SpelledNote) => void
  name?: (spelled: SpelledNote) => ReactNode
  chord?: boolean
  bare?: boolean
  title?: boolean
  className?: string
}) {
  const spell = useNoteSpelling()
  const nameOf = chord ? printedNote : spell
  const face = (name ?? nameOf)(value)
  return (
    <Picker
      label={label}
      face={face}
      spoken={typeof face === 'string' ? face : nameOf(value)}
      look={title ? 'title' : bare ? 'bare' : 'field'}
      className={className}
    >
      {({ close, start }) => (
        <OctaveGrid
          label={label}
          split
          nameOf={nameOf}
          value={value}
          start={start}
          onChoose={(spelled) => {
            close()
            if (!sameNote(spelled, value)) onChange(spelled)
          }}
        />
      )}
    </Picker>
  )
}
