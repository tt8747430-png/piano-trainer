import { useTranslation } from 'react-i18next'
import { isHandLayer, type NoteLayer } from '@/features/score-editor'
import { CLEF_FORMS, CLEFS, type Clef, type ClefShape } from '@/shared/lib/music'
import { useScoreEditorContext } from '../model/editor-context'
import { PickerCell, PickerGrid } from '@/shared/ui/pickers/PickerGrid'
import { ClefSign } from '@/shared/ui/pickers/picker-pictures'

const FAMILIES: readonly ClefShape[] = ['G', 'C', 'F']
const family = (shape: ClefShape): Clef[] =>
  CLEFS.filter((clef) => CLEF_FORMS[clef].shape === shape)

export function ClefPicker({
  staff,
  bar,
  to,
  current,
}: {
  staff: NoteLayer | null
  bar: number
  to: number | undefined
  current: Clef | null
}) {
  const { t } = useTranslation('editor')
  const { actions } = useScoreEditorContext()
  const cell = (clef: Clef) => (
    <PickerCell
      key={clef}
      label={t(`clef.${clef}`)}
      pressed={current === clef}
      onClick={() =>
        staff === null || (current === clef && to === undefined)
          ? undefined
          : actions.dispatch({
              type: 'clef',
              staff,
              clef,
              bar,
              ...(to !== undefined && isHandLayer(staff) ? { to } : {}),
            })
      }
    >
      <ClefSign clef={clef} />
    </PickerCell>
  )
  return (
    <PickerGrid
      label={t('palette.category.clef')}
      rows={FAMILIES.map((shape) => ({
        label: t(`clef.family.${shape}`),
        cells: family(shape).map(cell),
      }))}
    />
  )
}
