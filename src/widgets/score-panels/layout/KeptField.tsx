import { useState } from 'react'
import { Field } from '@piano/ui'

export function KeptField({
  label,
  value,
  rows,
  required = false,
  maxLength,
  onKeep,
}: {
  label: string
  value: string
  rows?: number
  required?: boolean
  maxLength: number
  onKeep: (value: string) => void
}) {
  const [typed, setTyped] = useState<string | null>(null)
  const keep = () => {
    if (typed !== null && typed !== value && !(required && typed.trim() === '')) onKeep(typed)
    setTyped(null)
  }
  return (
    <Field
      label={label}
      value={typed ?? value}
      maxLength={maxLength}
      onChange={setTyped}
      onBlur={keep}
      {...(rows === undefined
        ? {
            enterKeyHint: 'done' as const,
            onKeyDown: (event) => {
              if (event.key === 'Enter') keep()
            },
          }
        : { rows })}
    />
  )
}
