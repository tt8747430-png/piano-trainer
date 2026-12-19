import { CommandKey } from './palette-keys'
import { FIELD_FACES, type FieldKey as Field } from './field-keys'

export function FieldKey({ field }: { field: Field }) {
  const { sign, face } = FIELD_FACES[field]
  return (
    <CommandKey command={`score/field-${field}`}>
      <span aria-hidden className={face}>
        {sign}
      </span>
    </CommandKey>
  )
}
