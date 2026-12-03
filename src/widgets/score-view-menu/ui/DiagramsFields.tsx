import { useTranslation } from 'react-i18next'
import { selectScoreView, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/set-preference'
import { PartRow, PartRows } from './PartRows'
import { ViewPart } from './ViewPart'

/**
 * Diagrams' own options (ADR 0108), one card as the board's View panel draws it: the beat strip under
 * the chords, then the line sung under it, greyed where the music has no words (`noWords`, why).
 */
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
