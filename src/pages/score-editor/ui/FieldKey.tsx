import { useTranslation } from 'react-i18next'
import { useScoreEditorContext } from '../model/editor-context'
import { fieldOf } from '../model/fields'
import { useFieldReason } from '../model/use-field-reason'
import { FIELD_KEYS, type FieldKind } from './field-keys'
import { PaletteKey } from './palette-keys'

export function FieldKey({ field }: { field: FieldKind }) {
  const { t } = useTranslation('editor')
  const { view } = useScoreEditorContext()
  const why = useFieldReason(field)
  const key = FIELD_KEYS[field]
  return (
    <PaletteKey
      label={t(key.label)}
      tool={key.tool}
      disabled={why !== undefined}
      reason={why}
      onClick={() => view.openField(fieldOf(field))}
    >
      <span aria-hidden className={key.face}>
        {key.sign}
      </span>
    </PaletteKey>
  )
}
