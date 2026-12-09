import { useTranslation } from 'react-i18next'
import { PanelField } from '@/shared/ui'
import { EDITING_PARTS, SHEET_PARTS, type SheetPart } from '../model/score-parts'
import { useEditingView } from '../model/layout-context'
import { PartRows } from './PartRows'
import { ViewPart } from './ViewPart'

export function SheetViewFields({ parts = SHEET_PARTS }: { parts?: readonly SheetPart[] }) {
  const { t } = useTranslation('player')
  const editing = useEditingView()
  const shown = SHEET_PARTS.filter(
    (part) => parts.includes(part) && (editing || !EDITING_PARTS.some((each) => each === part)),
  )
  return (
    <PanelField label={t('views.onThePage')}>
      <PartRows>
        {shown.map((part) => (
          <ViewPart key={part} part={part} />
        ))}
      </PartRows>
    </PanelField>
  )
}
