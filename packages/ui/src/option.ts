import type { ReactNode } from 'react'

export type OptionValue = string | number

export interface Option<V extends OptionValue> {
  readonly value: V
  readonly label: string
  readonly face?: ReactNode
  readonly icon?: ReactNode
  readonly title?: string
  readonly detail?: string
  readonly short?: string
  readonly reason?: string | undefined
  readonly count?: number
  readonly swatch?: string
}

export interface OptionGroup<V extends OptionValue> {
  readonly label?: string
  readonly options: readonly Option<V>[]
}

export type OptionSet<V extends OptionValue> =
  | { readonly options: readonly Option<V>[]; readonly groups?: undefined }
  | { readonly groups: readonly OptionGroup<V>[]; readonly options?: undefined }

export const optionsIn = <V extends OptionValue>(set: OptionSet<V>): readonly Option<V>[] =>
  set.groups ? set.groups.flatMap((group) => group.options) : set.options

export function optionName(option: Option<OptionValue>): string | undefined {
  const { label, title } = option
  if (title === undefined) return undefined
  const words = /[\p{L}0-9]/u.test(label)
  const said = label.length > 1 && title.toLocaleLowerCase().includes(label.toLocaleLowerCase())
  return !words || said ? title : `${label} · ${title}`
}
