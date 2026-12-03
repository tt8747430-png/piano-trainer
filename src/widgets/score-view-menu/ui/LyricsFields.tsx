import { useTranslation } from 'react-i18next'
import { selectScoreView, TEXT_SIZES, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/set-preference'
import { PanelField, Segmented } from '@/shared/ui'
import { PartRow, PartRows } from './PartRows'

/**
 * Chords over lyrics' own options (ADR 0108, Chordify's view settings), as the board's View panel
 * draws them: Text size, Small · Medium · Large, under its name; then one card of the song's chord
 * diagrams pinned under the strip and the beat strip over the words.
 */
export function LyricsFields() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const { textSize, pinned, lyricsStrip } = useSettings(selectScoreView)
  const label = t('views.textSize.label')
  return (
    <>
      <PanelField label={label}>
        <Segmented
          label={label}
          value={textSize}
          options={TEXT_SIZES.map((each) => ({ value: each, label: t(`views.textSize.${each}`) }))}
          onChange={(chosen) => setScoreView(store, { textSize: chosen })}
        />
      </PanelField>
      <PartRows>
        <PartRow
          label={t('views.chordDiagrams')}
          on={pinned}
          onChange={(on) => setScoreView(store, { pinned: on })}
        />
        <PartRow
          label={t('views.beatStrip')}
          on={lyricsStrip}
          onChange={(on) => setScoreView(store, { lyricsStrip: on })}
        />
      </PartRows>
    </>
  )
}
