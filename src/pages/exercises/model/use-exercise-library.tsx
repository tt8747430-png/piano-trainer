import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  exercisesOnShelf,
  groupPaint,
  groupsOnShelf,
  type ExerciseShelf,
} from '@/entities/exercise'
import { localDay, selectExercised, useProgress } from '@/entities/progress'
import {
  favouriteAction,
  usePracticeFavourites,
  type LibraryGroup,
  type LibraryItem,
} from '@/features/manage-items'
import { localText } from '@/shared/i18n'

export function useExerciseLibrary(shelf: ExerciseShelf): {
  groups: readonly LibraryGroup[]
  items: readonly LibraryItem[]
} {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const favourites = usePracticeFavourites('exercises')
  const exercised = useProgress(selectExercised)
  const today = localDay(new Date())
  const shelfGroups = groupsOnShelf(shelf)
  const groups = shelfGroups.map(({ key, name }) => ({
    id: key,
    name: localText(name, locale),
  }))
  const paintOf = (key: string) => {
    const group = shelfGroups.find((each) => each.key === key)
    if (!group) throw new Error(`The exercise group "${key}" is not on the shelf "${shelf}"`)
    return groupPaint(group)
  }
  const items = exercisesOnShelf(shelf).map((exercise): LibraryItem => {
    const { group } = exercise
    const favourite = favourites.list.includes(exercise.id)
    return {
      id: exercise.id,
      name: localText(exercise.name, locale),
      detail: localText(exercise.focus ?? exercise.trains, locale),
      group,
      stage: exercise.stage,
      picture: { kind: 'word', text: exercise.mark ?? '', paint: paintOf(group) },
      link: <Link to="/practice/exercises/$exerciseId" params={{ exerciseId: exercise.id }} />,
      favourite,
      actions: [favouriteAction(favourite, () => favourites.toggle(exercise.id))],
      ...(exercised[exercise.id] === today
        ? {
            trailing: (
              <span className="flex items-center gap-1 text-sm font-semibold text-success">
                <Check aria-hidden className="size-4" strokeWidth={3} />
                {t('practice:exercisePage.doneToday')}
              </span>
            ),
          }
        : {}),
    }
  })
  return { groups, items }
}
