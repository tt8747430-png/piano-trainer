import { useTranslation } from 'react-i18next'
import { useScaleKindName } from '@/shared/i18n'
import { CHURCH_MODES, type ChurchMode } from '@piano/music'
import { Picker, LabelledControl } from '@piano/ui'
import type { ProgressionsView } from '../model/progressions-view'

type ModeChoice = 'key' | ChurchMode
const MODE_CHOICES: readonly ModeChoice[] = ['key', ...CHURCH_MODES]

export function ProgressionReading({
  view,
  onChange,
}: {
  view: ProgressionsView
  onChange: (change: Partial<ProgressionsView>) => void
}) {
  const { t } = useTranslation(['practice', 'music'])
  const nameScale = useScaleKindName()
  const modeName = (mode: ModeChoice) => (mode === 'key' ? t('music:key.mode') : nameScale(mode))
  return (
    <LabelledControl
      label={t('practice:progressions.mode.label')}
      info={t('practice:progressions.mode.info')}
    >
      <Picker<ModeChoice>
        label={t('practice:progressions.mode.label')}
        value={view.mode ?? 'key'}
        onChange={(mode) => onChange({ mode: mode === 'key' ? undefined : mode })}
        options={MODE_CHOICES.map((mode) => ({ value: mode, label: modeName(mode) }))}
        look="bare"
      />
    </LabelledControl>
  )
}
