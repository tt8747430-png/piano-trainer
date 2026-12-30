import { useTranslation } from 'react-i18next'
import {
  selectScoreView,
  useSettings,
  useSettingsStoreApi,
  type MusicView,
} from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { Group, Choice } from '@piano/ui'
import { PAGE_FOLLOWS } from '@piano/ui/lib'
import { useSheetLayout, type ScoreRoom } from '../model/use-sheet-layout'
import { DiagramsFields } from './DiagramsFields'
import { GridFields } from './GridFields'
import { LyricsFields } from './LyricsFields'
import { SheetViewFields } from './SheetViewFields'
import { ViewCards } from './ViewCards'

function LayoutField({ room }: { room: ScoreRoom | undefined }) {
  const { t } = useTranslation('music')
  const { layout, views, onLayout } = useSheetLayout(room)
  const label = t('sheet.layout.label')
  return (
    <Group title={label} tag="h4" surface="bare">
      <Choice
        label={label}
        value={layout}
        options={views.map((each) => ({ value: each, label: t(`sheet.layout.${each}`) }))}
        onChange={onLayout}
      />
    </Group>
  )
}

function PageFollowField({ room }: { room: ScoreRoom | undefined }) {
  const { t } = useTranslation('music')
  const store = useSettingsStoreApi()
  const follow = useSettings((state) => selectScoreView(state).pageFollow)
  const { layout } = useSheetLayout(room)
  if (layout === 'panorama') return null
  const label = t('sheet.follow.label')
  return (
    <Group title={label} tag="h4" surface="bare">
      <Choice
        label={label}
        value={follow}
        options={PAGE_FOLLOWS.map((each) => ({ value: each, label: t(`sheet.follow.${each}`) }))}
        onChange={(pageFollow) => setScoreView(store, { pageFollow })}
      />
    </Group>
  )
}

function ViewOptions({
  view,
  words,
  room,
}: {
  view: MusicView
  words: boolean
  room: ScoreRoom | undefined
}) {
  const { t } = useTranslation('player')
  const noWords = words ? undefined : t('views.noWords')
  switch (view) {
    case 'sheet':
      return (
        <>
          <LayoutField room={room} />
          <PageFollowField room={room} />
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

export function ScoreViewSettings({
  view,
  words,
  reasons,
  onPick,
  room,
}: {
  view: MusicView
  words: boolean
  reasons: Partial<Record<MusicView, string>>
  onPick: (view: MusicView) => void
  room?: ScoreRoom
}) {
  return (
    <>
      <ViewCards value={view} reasons={reasons} onChange={onPick} />
      <ViewOptions view={view} words={words} room={room} />
    </>
  )
}
