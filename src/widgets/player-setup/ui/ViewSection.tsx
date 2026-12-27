import { useTranslation } from 'react-i18next'
import { type MusicView } from '@/entities/settings'
import { SHEET_VIEWS } from '@/shared/lib'
import { Group, Choice } from '@/shared/ui'
import { useSheetLayout } from '../model/use-sheet-layout'
import { DiagramsFields } from './DiagramsFields'
import { GridFields } from './GridFields'
import { LyricsFields } from './LyricsFields'
import { SheetViewFields } from './SheetViewFields'
import { ViewCards } from './ViewCards'

function LayoutField() {
  const { t } = useTranslation('music')
  const { layout, onLayout } = useSheetLayout()
  const label = t('sheet.layout.label')
  return (
    <Group title={label} tag="h4" surface="framed">
      <Choice
        label={label}
        value={layout}
        options={SHEET_VIEWS.map((each) => ({ value: each, label: t(`sheet.layout.${each}`) }))}
        onChange={onLayout}
      />
    </Group>
  )
}

function ViewOptions({ view, words }: { view: MusicView; words: boolean }) {
  const { t } = useTranslation('player')
  const noWords = words ? undefined : t('views.noWords')
  switch (view) {
    case 'sheet':
      return (
        <>
          <LayoutField />
          <SheetViewFields />
        </>
      )
    case 'diagrams':
      return <DiagramsFields noWords={noWords} />
    case 'lyrics':
      return <LyricsFields />
    case 'grid':
      return <GridFields />
  }
}

export function ViewSection({ view, words }: { view: MusicView; words: boolean }) {
  const { t } = useTranslation('player')
  return (
    <Group surface="bare" title={t(`views.${view}`)} className="gap-3">
      <ViewOptions view={view} words={words} />
    </Group>
  )
}

export function ViewPanel({
  view,
  words,
  reasons,
  onPick,
}: {
  view: MusicView
  words: boolean
  reasons: Partial<Record<MusicView, string>>
  onPick: (view: MusicView) => void
}) {
  return (
    <div className="flex flex-col gap-6">
      <ViewCards value={view} reasons={reasons} onChange={onPick} />
      <ViewOptions view={view} words={words} />
    </div>
  )
}
