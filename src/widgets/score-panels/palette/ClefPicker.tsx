import { useTranslation } from 'react-i18next'
import { type NoteLayer } from '@/entities/piece'
import { CLEF_FORMS, CLEFS, type Clef } from '@piano/music'
import { useScoreEditorContext } from '@/features/edit-score'
import { PickerCell, PickerGrid, MusicSign } from '@piano/ui/music'

const FAMILIES = ['G', 'C', 'F', 'other'] as const
type ClefFamily = (typeof FAMILIES)[number]
const familyOf = (clef: Clef): ClefFamily => {
  const { shape, hidden } = CLEF_FORMS[clef]
  return hidden || shape === 'percussion' ? 'other' : shape
}
const clefsIn = (family: ClefFamily): Clef[] => CLEFS.filter((clef) => familyOf(clef) === family)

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
              ...(to !== undefined ? { to } : {}),
            })
      }
    >
      <MusicSign sign={{ clef }} />
    </PickerCell>
  )
  return (
    <PickerGrid
      label={t('palette.category.clef')}
      rows={FAMILIES.map((family) => ({
        id: `clef/${family}`,
        label: t(`clef.family.${family}`),
        cells: clefsIn(family).map(cell),
      }))}
    />
  )
}
