import type { ReactNode } from 'react'

export type OptionValue = string | number

export interface Option<V extends OptionValue> {
  readonly value: V
  readonly label: string
  readonly icon?: ReactNode
  readonly title?: string
  readonly detail?: string
  readonly short?: string
  readonly reason?: string | undefined
  readonly count?: number
}

export function optionName(option: Option<OptionValue>): string | undefined {
  const { label, title } = option
  if (title === undefined) return undefined
  const words = /[\p{L}0-9]/u.test(label)
  const said = label.length > 1 && title.toLocaleLowerCase().includes(label.toLocaleLowerCase())
  return !words || said ? title : `${label} · ${title}`
}

interface OptionGroup<V extends OptionValue> {
  readonly label: string
  readonly options: readonly Option<V>[]
}

export interface ChoiceGroup<V extends OptionValue> {
  readonly label?: string
  readonly options: readonly Option<V>[]
}

export type Choices<V extends OptionValue> =
  | { readonly options: readonly Option<V>[]; readonly groups?: never }
  | { readonly groups: readonly OptionGroup<V>[]; readonly options?: never }

export const choiceGroups = <V extends OptionValue>(
  choices: Choices<V>,
): readonly ChoiceGroup<V>[] => choices.groups ?? [{ options: choices.options }]

export const listKey = <V extends OptionValue>(groups: readonly ChoiceGroup<V>[]): string =>
  groups.flatMap((group) => group.options.map((option) => option.value)).join('\n')
