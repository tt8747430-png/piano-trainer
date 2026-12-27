import { useTranslation } from 'react-i18next'
import { selectScoreView, TEXT_SIZES, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'
import { Group, Choice } from '@/shared/ui'
import { PartRow, PartRows } from './PartRows'

export function LyricsFields() {
  const { t } = useTranslation('player')
  const store = useSettingsStoreApi()
  const { textSize, pinned, lyricsStrip } = useSettings(selectScoreView)
  const label = t('views.textSize.label')
  return (
    <>
      <Group title={label} tag="h4" surface="framed">
        <Choice
          label={label}
          value={textSize}
          options={TEXT_SIZES.map((each) => ({ value: each, label: t(`views.textSize.${each}`) }))}
          onChange={(chosen) => setScoreView(store, { textSize: chosen })}
        />
      </Group>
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
