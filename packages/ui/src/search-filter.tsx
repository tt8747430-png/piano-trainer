import type { ReactNode } from 'react'
import { Choice } from './Choice'
import type { OptionValue } from './option'

export interface SearchFilter {
  readonly id: string
  readonly on: boolean
  readonly counts: boolean
  readonly chip: string | undefined
  readonly field: ReactNode
  off(): void
}

export function filterOf<V extends OptionValue>({
  id,
  title,
  value,
  any,
  options,
  onChange,
  chip,
  counts = true,
}: {
  id: string
  title: string
  value: V
  any?: V
  options: readonly { readonly value: V; readonly label: string; readonly count?: number }[]
  onChange: (value: V) => void
  chip?: (label: string) => string
  counts?: boolean
}): SearchFilter {
  const chosen = options.find((option) => option.value === value)
  const on = counts && any !== undefined && value !== any
  return {
    id,
    on,
    counts,
    chip: on && chosen ? (chip?.(chosen.label) ?? chosen.label) : undefined,
    off: () => {
      if (any !== undefined) onChange(any)
    },
    field: (
      <Choice
        key={id}
        look="chips"
        field="fold"
        label={title}
        value={value}
        options={options}
        onChange={onChange}
      />
    ),
  }
}
