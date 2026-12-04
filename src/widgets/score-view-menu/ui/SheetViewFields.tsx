import { useTranslation } from 'react-i18next'
import { PanelField } from '@/shared/ui'
import { SHEET_PARTS, type SheetPart } from '../model/score-parts'
import { PartRows } from './PartRows'
import { ViewPart } from './ViewPart'

export function SheetViewFields({ parts = SHEET_PARTS }: { parts?: readonly SheetPart[] }) {
  const { t } = useTranslation('player')
  return (
    <PanelField label={t('views.onThePage')}>
      <PartRows>
        {SHEET_PARTS.filter((part) => parts.includes(part)).map((part) => (
          <ViewPart key={part} part={part} />
        ))}
      </PartRows>
    </PanelField>
  )
}
