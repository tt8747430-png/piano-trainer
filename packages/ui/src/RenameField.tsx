import { useState } from 'react'
import { Field } from './Field'
import { handOnFocus } from './hand-on-focus'
import { rowActAfter } from './use-row-focus'

export function RenameField({
  label,
  name,
  maxLength,
  onDone,
}: {
  label: string
  name: string
  maxLength?: number
  onDone: (name: string | null) => void
}) {
  const [typed, setTyped] = useState(name)
  const keep = () => onDone(typed.trim() === name ? null : typed)
  return (
    <Field
      autoFocus
      holds="name"
      label={label}
      labelHidden
      value={typed}
      {...(maxLength === undefined ? {} : { maxLength })}
      onChange={setTyped}
      onBlur={keep}
      onKeyDown={(event) => {
        if (event.key !== 'Enter' && event.key !== 'Escape') return
        handOnFocus(rowActAfter(event.currentTarget))
        if (event.key === 'Enter') return keep()
        event.stopPropagation()
        onDone(null)
      }}
      className="flex-1"
    />
  )
}
