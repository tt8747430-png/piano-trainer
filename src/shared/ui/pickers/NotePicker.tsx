import type { ReactNode } from 'react'
import { printedNote, sameNote, type SpelledNote } from '@/shared/lib/music'
import { OctaveGrid } from './OctaveGrid'
import { Picker } from '../Picker'

export function NotePicker({
  label,
  value,
  onChange,
  name = printedNote,
  bare,
  title,
  className,
}: {
  label: string
  value: SpelledNote
  onChange: (spelled: SpelledNote) => void
  name?: (spelled: SpelledNote) => ReactNode
  bare?: boolean
  title?: boolean
  className?: string
}) {
  const face = name(value)
  return (
    <Picker
      label={label}
      face={face}
      spoken={typeof face === 'string' ? face : printedNote(value)}
      look={title ? 'title' : bare ? 'bare' : 'field'}
      className={className}
    >
      {({ close, start }) => (
        <OctaveGrid
          label={label}
          split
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
