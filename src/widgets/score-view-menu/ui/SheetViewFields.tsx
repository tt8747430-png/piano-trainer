import { useTranslation } from 'react-i18next'
import { PanelField } from '@/shared/ui'
import { SHEET_PARTS, type SheetPart } from '../model/score-parts'
import { PartRows } from './PartRows'
import { ViewPart } from './ViewPart'

/**
 * The sheet music's On the page (ADR 0096, 0108, 0115): what it shows, a switch row each in one card,
 * as the board's View panel draws it (`parts`: the Player's every one, the editor's what a score
 * prints). Which staves play and show is the Player's Setup's (A35).
 */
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
