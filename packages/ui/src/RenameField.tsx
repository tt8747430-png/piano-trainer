import { useState } from 'react'
import { Field } from './Field'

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
        if (event.key === 'Enter') keep()
        if (event.key === 'Escape') onDone(null)
      }}
      className="flex-1"
    />
  )
}
