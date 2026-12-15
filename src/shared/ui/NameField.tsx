import type { ComponentProps } from 'react'
import { cn } from '@/shared/lib'
import { InputGroup, InputGroupInput } from './primitives/input-group'

export function NameField({
  label,
  className,
  ...input
}: { label: string; className?: string } & Omit<
  ComponentProps<typeof InputGroupInput>,
  'className'
>) {
  return (
    <label className={cn('flex flex-col gap-2', className)}>
      <span className="caps mx-4">{label}</span>
      <InputGroup className="h-13 rounded-card bg-card">
        <InputGroupInput
          autoComplete="off"
          autoCapitalize="words"
          enterKeyHint="done"
          {...input}
          className="px-4 text-lg md:text-lg"
        />
      </InputGroup>
    </label>
  )
}
