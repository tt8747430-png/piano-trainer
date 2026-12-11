import type { ReactNode } from 'react'
import { printedNote, sameNote, type SpelledNote } from '@/shared/lib/music'
import { OctaveGrid } from './OctaveGrid'
import { PickerShell } from './PickerShell'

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
  return (
    <PickerShell
      label={label}
      value={name(value)}
      spoken={printedNote(value)}
      bare={bare}
      title={title}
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
    </PickerShell>
  )
}
