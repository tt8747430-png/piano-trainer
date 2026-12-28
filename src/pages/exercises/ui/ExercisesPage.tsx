import { useLocale } from '@piano/ui/lib'
import { BackButton } from '@piano/ui'
import { useSearch } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { exerciseShelfName } from '@/entities/exercise'
import { PracticeLibrary, useArrangeMode, useLibraryNew } from '@/widgets/collection'
import { useExerciseLibrary } from '../model/use-exercise-library'

export function ExercisesPage() {
  const { t } = useTranslation('practice')
  const { book: shelf, ...view } = useSearch({ from: '/shell/practice/exercises' })
  const { groups, items } = useExerciseLibrary(shelf)
  const title = exerciseShelfName(shelf, useLocale())
  const { editing, edit } = useArrangeMode()
  const creating = useLibraryNew('exercises', [])
  return (
    <div className="flex flex-col gap-4 pb-4">
      <PracticeLibrary
        header={{
          titleStyle: 'large',
          title,
          back: <BackButton />,
          edit,
          more: creating.menu,
        }}
        kind="exercises"
        view={view}
        items={items}
        groups={groups}
        groupWord="book"
        levels
        columns={{
          name: t('library.table.exercise'),
          second: t('library.table.focus'),
          shares: [2, 3, 1],
        }}
        screen={title}
        editing={editing}
      />
      {editing ? null : creating.sheet}
    </div>
  )
}
