import { Library } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { type MenuAction, LessonIcon } from '@/shared/ui'
import type { LearnItemKind } from './NewLearnItemSheet'

export function useNewLearnItemActions(
  onPick: (kind: LearnItemKind) => void,
): readonly MenuAction[] {
  const { t } = useTranslation('learn')
  return [
    {
      key: 'lesson',
      label: t('personal.newLesson'),
      icon: LessonIcon,
      onSelect: () => onPick('lesson'),
    },
    {
      key: 'course',
      label: t('personal.newCourse'),
      icon: Library,
      onSelect: () => onPick('course'),
    },
  ]
}
