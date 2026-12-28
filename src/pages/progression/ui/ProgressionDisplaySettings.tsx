import { useInversionOptions } from '@piano/ui/music'
import { useTranslation } from 'react-i18next'
import {
  PROGRESSION_NAMES,
  PROGRESSION_VOICINGS,
  selectProgressions,
  useSettings,
  useSettingsStoreApi,
} from '@/entities/settings'
import { setProgressions } from '@/features/preferences'
import { INVERSIONS } from '@piano/music'
import { Choice, Group } from '@piano/ui'

export function ProgressionDisplaySettings() {
  const { t } = useTranslation('practice')
  const inversions = useInversionOptions(4)
  const store = useSettingsStoreApi()
  const progressions = useSettings(selectProgressions)
  return (
    <Group surface="fill" label={t('progressions.settings')}>
      <Choice
        field="under"
        setting="progressions.names"
        label={t('progressions.names.label')}
        value={progressions.names}
        options={PROGRESSION_NAMES.map((names) => ({
          value: names,
          label: t(`progressions.names.${names}`),
        }))}
        onChange={(names) => setProgressions(store, { names })}
      />
      <Choice
        field="under"
        setting="progressions.voicing"
        label={t('progressions.voicing.label')}
        value={progressions.voicing}
        options={PROGRESSION_VOICINGS.map((voicing) => ({
          value: voicing,
          label: t(`progressions.voicing.${voicing}`),
        }))}
        onChange={(voicing) => setProgressions(store, { voicing })}
      />
      {progressions.voicing === 'led' ? (
        <Choice
          field="under"
          setting="progressions.inversion"
          label={t('progressions.inversion.label')}
          options={inversions}
          value={progressions.inversion}
          onChange={(next) => {
            const inversion = INVERSIONS.find((one) => one === next)
            if (inversion !== undefined) setProgressions(store, { inversion })
          }}
        />
      ) : null}
    </Group>
  )
}
