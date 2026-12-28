import type { OptionValue } from './option'

interface FilterOption {
  readonly key: string
  readonly label: string
  readonly count: number | undefined
  readonly chosen: boolean
  choose(): void
}

export interface SearchFilter {
  readonly id: string
  readonly title: string
  readonly shown: string
  readonly on: boolean
  readonly sorts: boolean
  readonly options: readonly FilterOption[]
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
}: {
  id: string
  title: string
  value: V
  any?: V
  options: readonly { readonly value: V; readonly label: string; readonly count?: number }[]
  onChange: (value: V) => void
  chip?: (label: string) => string
}): SearchFilter {
  const sorts = any === undefined
  const on = !sorts && value !== any
  const chosen = options.find((option) => option.value === value)?.label ?? ''
  return {
    id,
    title,
    on,
    sorts,
    shown: on || sorts ? (chip?.(chosen) ?? chosen) : title,
    options: options.map((option) => ({
      key: String(option.value),
      label: option.label,
      count: option.count,
      chosen: option.value === value,
      choose: () => onChange(option.value),
    })),
    off: () => {
      if (any !== undefined) onChange(any)
    },
  }
}
