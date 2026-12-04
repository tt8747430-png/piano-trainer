import { Link } from '@tanstack/react-router'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { EXERCISE_SHELVES, exercisesOnShelf, SHELF_TILES } from '@/entities/exercise'
import { selectMetronome, selectTuner, useSettings } from '@/entities/settings'
import { useFold } from '@/features/fold-section'
import { cn, OPEN_PLAINLY } from '@/shared/lib'
import { FoldSection, GROUPED_LIST, PlaceRow, ScreenHeader, type Tile } from '@/shared/ui'
import { PlaceActions } from '@/widgets/app-nav'
import {
  PRACTICE_GROUPS,
  PRACTICE_PAGES,
  usePageWords,
  type PracticePageId,
} from '@/widgets/practice-pages'
import { PageCard } from './PageCard'

interface Place {
  key: string
  title: string
  detail: string
  tile: Tile
  link: ReactElement
}

function PracticeGroup({
  id,
  title,
  headingClassName,
  children,
}: {
  id: 'theory' | 'exercises' | 'tools'
  title: string
  headingClassName: string
  children: ReactNode
}) {
  const fold = useFold(`practice.${id}`)
  return (
    <FoldSection title={title} fold={fold} headingClassName={headingClassName}>
      {children}
    </FoldSection>
  )
}

function useGroups(): readonly {
  id: 'theory' | 'exercises' | 'tools'
  places: readonly Place[]
}[] {
  const { t } = useTranslation('practice')
  const words = usePageWords()
  const metronome = useSettings(selectMetronome)
  const { a4 } = useSettings(selectTuner)
  const page = (id: PracticePageId): Place => {
    const { to, tile } = PRACTICE_PAGES[id]
    const detail =
      id === 'metronome'
        ? t('toolValue.metronome', { bpm: metronome.bpm, meter: metronome.meter })
        : id === 'tuner'
          ? t('toolValue.tuner', { hz: a4 })
          : words(id).about
    return {
      key: id,
      title: words(id).title,
      detail,
      tile,
      link: <Link to={to} state={OPEN_PLAINLY} />,
    }
  }
  const pagesOf = (id: 'theory' | 'tools'): readonly Place[] =>
    (PRACTICE_GROUPS.find((group) => group.id === id)?.pages ?? []).map(page)
  return [
    { id: 'theory', places: pagesOf('theory') },
    {
      id: 'exercises',
      places: EXERCISE_SHELVES.map((shelf) => ({
        key: shelf,
        title: t(`exercises.shelves.${shelf}`),
        detail: t('exercises.count', { count: exercisesOnShelf(shelf).length }),
        tile: SHELF_TILES[shelf],
        link: <Link to="/practice/exercises" search={{ book: shelf }} state={OPEN_PLAINLY} />,
      })),
    },
    { id: 'tools', places: pagesOf('tools') },
  ]
}

export function PracticePage() {
  const { t } = useTranslation('practice')
  const groups = useGroups()
  return (
    <div className="flex flex-col">
      <ScreenHeader title={t('title')} large tools={<PlaceActions />} />
      <div className="mt-5 flex flex-col gap-8 lg:mt-[33px]">
        {groups.map(({ id, places }) => (
          <PracticeGroup
            key={id}
            id={id}
            title={t(`groups.${id}`)}
            headingClassName="font-sans text-xl font-bold"
          >
            <ul className={cn(GROUPED_LIST, 'lg:hidden')}>
              {places.map(({ key, title, detail, tile, link }) => (
                <PlaceRow
                  key={key}
                  icon={tile.icon}
                  picture={tile.picture}
                  paint={tile.paint}
                  title={title}
                  detail={detail}
                  render={link}
                />
              ))}
            </ul>
            <ul className="hidden grid-cols-3 gap-4 lg:grid xl:grid-cols-5">
              {places.map(({ key, ...place }) => (
                <li key={key} className="flex min-w-0 [&>a]:flex-1">
                  <PageCard {...place} />
                </li>
              ))}
            </ul>
          </PracticeGroup>
        ))}
      </div>
    </div>
  )
}
