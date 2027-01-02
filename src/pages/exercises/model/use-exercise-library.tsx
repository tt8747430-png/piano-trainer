import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { Check } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import {
  exerciseChoice,
  exercisesOnShelf,
  groupPaint,
  groupsOnShelf,
  type Exercise,
  type ExerciseShelf,
} from '@/entities/exercise'
import { selectExercised, useProgress } from '@/entities/progress'
import {
  favouriteAction,
  usePracticeFavourites,
  type LibraryGroup,
  type LibraryItem,
} from '@/features/manage-items'
import { arrangeExercise } from '@/features/playback'
import { localText } from '@/shared/i18n'
import { runSounds } from '@/shared/lib/schedule'
import { usePlayback } from '@/shared/lib/services'
import { useToday } from '@/widgets/practice-days'
import { firstBarsOf } from '@piano/music/notation'

const HEARD_BARS = 4

const openingSounds = (exercise: Exercise) =>
  runSounds(
    firstBarsOf(arrangeExercise(exercise.drill, exerciseChoice(exercise, {})), HEARD_BARS),
    exercise.tempo,
  )

export function useExerciseLibrary(shelf: ExerciseShelf): {
  groups: readonly LibraryGroup[]
  items: readonly LibraryItem[]
} {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const favourites = usePracticeFavourites('exercises')
  const exercised = useProgress(selectExercised)
  const today = useToday()
  const { playing, toggle } = usePlayback<string>()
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
    const favourite = favourites.of(exercise.id)
    return {
      id: exercise.id,
      name: localText(exercise.name, locale),
      detail: localText(exercise.focus ?? exercise.trains, locale),
      group,
      stage: exercise.stage,
      picture: { kind: 'word', text: exercise.mark ?? '', paint: paintOf(group) },
      link: <Link to="/practice/exercises/$exerciseId" params={{ exerciseId: exercise.id }} />,
      favourite: favourite.on,
      actions: [favouriteAction(favourite)],
      sample: {
        playing: playing === exercise.id,
        toggle: () => toggle(exercise.id, () => openingSounds(exercise)),
      },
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
