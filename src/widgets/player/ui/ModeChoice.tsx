import { Choice } from '@piano/ui'
import { Metronome, Pencil, type LucideIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export type ScoreMode = 'practice' | 'edit'

export interface ScoreModes {
  readonly mode: ScoreMode
  readonly waiting?: string | undefined
  readonly onPractice: () => void
  readonly onEdit?: (() => void) | undefined
}

const named = (Icon: LucideIcon, name: string) => (
  <span className="flex items-center gap-2 font-semibold">
    <Icon aria-hidden className="size-4.5" />
    {name}
  </span>
)

export function ModeChoice({
  mode,
  waiting,
  onPractice,
  onEdit,
  className = '',
}: ScoreModes & { className?: string }) {
  const { t } = useTranslation('common')
  const practice = t('editMode.practice')
  const edit = t('editMode.editing')
  return (
    <Choice
      look="segments"
      label={t('editMode.label')}
      className={className}
      options={[
        {
          value: 'practice',
          label: practice,
          face: named(Metronome, practice),
          reason: mode === 'practice' ? undefined : waiting,
        },
        { value: 'edit', label: edit, face: named(Pencil, edit) },
      ]}
      value={mode}
      onChange={(next) => (next === 'edit' ? onEdit?.() : onPractice())}
    />
  )
}
