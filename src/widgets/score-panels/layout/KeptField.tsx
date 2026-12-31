import { useState } from 'react'
import { Field } from '@piano/ui'

export function KeptField({
  label,
  value,
  rows,
  required = false,
  maxLength,
  refusal,
  onKeep,
}: {
  label: string
  value: string
  rows?: number
  required?: boolean
  maxLength: number
  refusal?: (value: string) => string | undefined
  onKeep: (value: string) => void
}) {
  const [typed, setTyped] = useState<string | null>(null)
  const [error, setError] = useState<string>()
  const keep = () => {
    const refused = typed === null || typed.trim() === '' ? undefined : refusal?.(typed)
    setError(refused)
    if (refused !== undefined) return
    if (typed !== null && typed !== value && !(required && typed.trim() === '')) onKeep(typed)
    setTyped(null)
  }
  return (
    <Field
      label={label}
      value={typed ?? value}
      maxLength={maxLength}
      error={error}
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
