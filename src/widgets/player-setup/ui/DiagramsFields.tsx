import { Group, Row } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { ViewPart } from './ViewPart'

export function DiagramsFields({ noWords }: { noWords?: string | undefined }) {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const strip = useSettings((state) => selectScoreView(state).diagramsStrip)
  return (
    <Group surface="panel">
      <Row
        as="switch"
        title={t('views.beatStrip')}
        checked={strip}
        onCheckedChange={(diagramsStrip) => setScoreView(store, { diagramsStrip })}
      />
      <ViewPart part="lyrics" label={t('views.lyricsLine')} reason={noWords} />
    </Group>
  )
}
