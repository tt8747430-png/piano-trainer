import { use } from 'react'
import { TextCursorInput } from 'lucide-react'
import { CommandKey, WrittenKeys } from './palette-keys'
import { TypedOnTop } from './palette-form'
import { FIELD_FACES, type FieldKey as Field } from './field-keys'

export function FieldKey({ field }: { field: Field }) {
  const { sign, face } = FIELD_FACES[field]
  if (use(TypedOnTop)) return null
  return (
    <CommandKey command={`score/field-${field}`}>
      <span aria-hidden className={face}>
        {sign}
      </span>
    </CommandKey>
  )
}

export function FieldRow({ field }: { field: Field }) {
  return (
    <WrittenKeys written="name">
      <CommandKey command={`score/field-${field}`}>
        <TextCursorInput aria-hidden />
      </CommandKey>
    </WrittenKeys>
  )
}
