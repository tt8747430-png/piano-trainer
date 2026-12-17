import { Eye, SlidersHorizontal } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
  type MusicView,
} from '@/entities/settings'
import { useFold, setScoreView } from '@/features/preferences'
import { SHEET_VIEWS } from '@/shared/lib'
import { Group, PanelField, Segmented } from '@/shared/ui'
import { useOwnLayout } from '../model/layout-context'
import { DiagramsFields } from './DiagramsFields'
import { GridFields } from './GridFields'
import { LyricsFields } from './LyricsFields'
import { SheetViewFields } from './SheetViewFields'
import { ViewCards } from './ViewCards'

function LayoutField() {
  const { t } = useTranslation('music')
  const store = useSettingsStoreApi()
  const saved = useSettings((state) => selectScoreView(state).layout)
  const own = useOwnLayout()
  const layout = own?.layout ?? saved
  const label = t('sheet.layout.label')
  return (
    <PanelField label={label}>
      <Segmented
        label={label}
        value={layout}
        options={SHEET_VIEWS.map((each) => ({ value: each, label: t(`sheet.layout.${each}`) }))}
        onChange={(chosen) =>
          own ? own.onLayout(chosen) : setScoreView(store, { layout: chosen })
        }
      />
    </PanelField>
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
  const { t } = useTranslation('player')
  const views = useFold('player.view.views')
  const options = useFold('player.view.options')
  return (
    <div className="flex flex-col">
      <Group surface="bare" ruled icon={Eye} title={t('views.title')} fold={views}>
        <ViewCards value={view} reasons={reasons} onChange={onPick} />
      </Group>
      <Group
        surface="bare"
        ruled
        icon={SlidersHorizontal}
        title={t('views.options', { view: t(`views.short.${view}`) })}
        fold={options}
      >
        <ViewOptions view={view} words={words} />
      </Group>
    </div>
  )
}
