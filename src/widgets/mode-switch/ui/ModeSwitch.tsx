import { useTranslation } from 'react-i18next'
import { ViewPill } from '@/shared/ui'

export function ModeSwitch({
  mode,
  onSwitch,
  waiting,
}: {
  mode: 'play' | 'edit'
  onSwitch: () => void
  waiting?: string | undefined
}) {
  const { t } = useTranslation('common')
  return (
    <ViewPill
      label={t('editMode.label')}
      value={mode}
      views={[
        { value: 'play', label: t('editMode.play'), reason: mode === 'edit' ? waiting : undefined },
        { value: 'edit', label: t('editMode.editing') },
      ]}
      onChange={(next) => {
        if (next !== mode) onSwitch()
      }}
    />
  )
}
