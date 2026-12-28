import { Group, Choice, Row } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { selectScoreView, TEXT_SIZES, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setScoreView } from '@/features/preferences'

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
      <Group surface="panel">
        <Row
          as="switch"
          title={t('views.chordDiagrams')}
          checked={pinned}
          onCheckedChange={(on) => setScoreView(store, { pinned: on })}
        />
        <Row
          as="switch"
          title={t('views.beatStrip')}
          checked={lyricsStrip}
          onCheckedChange={(on) => setScoreView(store, { lyricsStrip: on })}
        />
      </Group>
    </>
  )
}
