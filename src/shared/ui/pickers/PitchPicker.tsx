import type { ReactElement } from 'react'
import { pitchClassOf, printedNote, type PitchClass } from '@/shared/lib/music'
import { OctaveGrid } from './OctaveGrid'
import { usualName } from './usual-name'
import { PickerShell } from './PickerShell'

export function PitchPicker({
  label,
  value,
  onChange,
  bare,
  trigger,
  className,
}: {
  label: string
  value: PitchClass
  onChange: (pc: PitchClass) => void
  bare?: boolean
  trigger?: ReactElement
  className?: string
}) {
  const name = printedNote(usualName(value))
  return (
    <PickerShell
      label={label}
      value={name}
      spoken={name}
      bare={bare}
      trigger={trigger}
      className={className}
    >
      {({ close, start }) => (
        <OctaveGrid
          label={label}
          split={false}
          value={usualName(value)}
          start={start}
          onChoose={(spelled) => {
            close()
            const pc = pitchClassOf(spelled)
            if (pc !== value) onChange(pc)
          }}
        />
      )}
    </PickerShell>
  )
}
