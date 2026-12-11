import { useTranslation } from 'react-i18next'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/set-preference'
import { PartRow, PartRows } from './PartRows'
import { ViewPart } from './ViewPart'

export function DiagramsFields({ noWords }: { noWords?: string | undefined }) {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const strip = useSettings((state) => selectScoreView(state).diagramsStrip)
  return (
    <PartRows>
      <PartRow
        label={t('views.beatStrip')}
        on={strip}
        onChange={(diagramsStrip) => setScoreView(store, { diagramsStrip })}
      />
      <ViewPart part="lyrics" label={t('views.lyricsLine')} reason={noWords} />
    </PartRows>
  )
}
