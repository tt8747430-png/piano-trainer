import type { ReactNode } from 'react'
import { choiceGroups, listKey, type Choices, type OptionValue } from './option'
import { OptionItems } from './OptionItems'
import { DropdownTrigger } from './DropdownTrigger'
import { Select, SelectContent } from './primitives/select'

export function Dropdown<V extends OptionValue>({
  label,
  value,
  onChange,
  bare = false,
  quiet = false,
  face,
  align,
  disabled = false,
  className,
  ...choices
}: {
  label: string
  value: V
  onChange: (value: V) => void
  bare?: boolean
  quiet?: boolean
  face?: (value: V) => ReactNode
  align?: 'start' | 'end'
  disabled?: boolean
  className?: string
} & Choices<V>) {
  const groups = choiceGroups(choices)
  const items = groups.flatMap((group) =>
    group.options.map((option) => ({ value: option.value, label: option.label })),
  )
  return (
    <Select
      items={items}
      value={value}
      disabled={disabled}
      onValueChange={(next) => {
        if (next !== null && next !== value) onChange(next)
      }}
    >
      <DropdownTrigger label={label} bare={bare || quiet} quiet={quiet} className={className}>
        {face}
      </DropdownTrigger>
      <SelectContent
        key={listKey(groups)}
        label={label}
        {...(align ? { align, alignItemWithTrigger: false } : {})}
        {...(quiet ? { className: 'w-50', sideOffset: 0 } : {})}
      >
        <OptionItems groups={groups} />
      </SelectContent>
    </Select>
  )
}
