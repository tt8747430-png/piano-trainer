import { PanelGroup } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { Group } from '@piano/ui'
import { EDITING_PARTS, HEARING_PARTS, SHEET_PARTS, type SheetPart } from '../model/score-parts'
import { useEditingView } from '../model/layout-context'
import { LetterKeys } from './LetterKeys'
import { ViewPart } from './ViewPart'

export function SheetViewFields({ parts = SHEET_PARTS }: { parts?: readonly SheetPart[] }) {
  const { t } = useTranslation('player')
  const editing = useEditingView()
  const shown = SHEET_PARTS.filter(
    (part) =>
      parts.includes(part) &&
      !HEARING_PARTS.some((each) => each === part) &&
      (editing || !EDITING_PARTS.some((each) => each === part)),
  )
  return (
    <>
      <Group title={t('views.onThePage')} tag="h4" surface="framed">
        <PanelGroup>
          {shown.map((part) => (
            <ViewPart key={part} part={part} />
          ))}
        </PanelGroup>
      </Group>
      {editing ? (
        <Group title={t('views.whileEditing')} tag="h4" surface="framed">
          <PanelGroup>
            {HEARING_PARTS.map((part) => (
              <ViewPart key={part} part={part} />
            ))}
            <LetterKeys />
          </PanelGroup>
        </Group>
      ) : null}
    </>
  )
}
