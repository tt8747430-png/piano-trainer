import { useTranslation } from 'react-i18next'
import { CHURCH_MODES, type ChurchMode } from '@/shared/lib/music'
import { Picker, Labelled } from '@/shared/ui'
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
  const modeName = (mode: ModeChoice) =>
    mode === 'key' ? t('music:key.mode') : t(`music:scaleKind.${mode}`)
  return (
    <Labelled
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
    </Labelled>
  )
}
