import { useLocale } from '@piano/ui/lib'
import { type Tile, usePitchName } from '@piano/ui/music'
import {
  PRACTICE_GROUPS,
  PRACTICE_PAGES,
  type PracticePageId,
  usePageWords,
} from '@/shared/practice-pages'
import { Link } from '@tanstack/react-router'
import type { ReactElement, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { exerciseShelves, exercisesOnShelf, shelfTile } from '@/entities/exercise'
import { selectMetronome, selectTuner, useSettings } from '@/entities/settings'
import { localText } from '@/shared/i18n'
import { useFold } from '@/features/preferences'
import { OPEN_PLAINLY } from '@/shared/lib'
import { midi } from '@piano/music'
import { Group, Row, ScreenHeader } from '@piano/ui'
import { PhoneSearchButton } from '@/widgets/app-nav'
import { PageCard } from './PageCard'
import { SongsToReplay } from './SongsToReplay'
import { TodaysPractice } from '@/widgets/practice-days'

const CONCERT_A = midi(69)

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
  children,
}: {
  id: 'theory' | 'exercises' | 'tools'
  title: string
  children: ReactNode
}) {
  const fold = useFold(`practice.${id}`)
  return (
    <Group level="section" surface="bare" title={title} fold={fold}>
      {children}
    </Group>
  )
}

function useGroups(): readonly {
  id: 'theory' | 'exercises' | 'tools'
  places: readonly Place[]
}[] {
  const { t } = useTranslation('practice')
  const locale = useLocale()
  const words = usePageWords()
  const metronome = useSettings(selectMetronome)
  const { a4 } = useSettings(selectTuner)
  const pitchName = usePitchName()
  const page = (id: PracticePageId): Place => {
    const { to, tile } = PRACTICE_PAGES[id]
    const detail =
      id === 'metronome'
        ? t('toolValue.metronome', { bpm: metronome.bpm, meter: metronome.meter })
        : id === 'tuner'
          ? t('toolValue.tuner', { note: pitchName(CONCERT_A), hz: a4 })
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
      places: [
        page('sightReading'),
        page('melodiesByEar'),
        ...exerciseShelves().map((shelf) => ({
          key: shelf.key,
          title: localText(shelf.name, locale),
          detail: t('exercises.count', { count: exercisesOnShelf(shelf.key).length }),
          tile: shelfTile(shelf),
          link: <Link to="/practice/exercises" search={{ book: shelf.key }} state={OPEN_PLAINLY} />,
        })),
      ],
    },
    { id: 'tools', places: pagesOf('tools') },
  ]
}

export function PracticePage() {
  const { t } = useTranslation('practice')
  const groups = useGroups()
  return (
    <div className="flex flex-col">
      <ScreenHeader title={t('title')} titleStyle="large" tools={<PhoneSearchButton />} />
      <div className="mt-2 flex flex-col gap-6 lg:mt-4">
        <TodaysPractice />
        <SongsToReplay />
        {groups.map(({ id, places }) => (
          <PracticeGroup key={id} id={id} title={t(`groups.${id}`)}>
            <Group list surface="columns" className="lg:hidden">
              {places.map(({ key, title, detail, tile, link }) => (
                <li key={key} className="min-w-0">
                  <Row
                    as="link"
                    size="place"
                    icon={tile.icon}
                    picture={tile.picture}
                    paint={tile.paint}
                    title={title}
                    detail={detail}
                    render={link}
                  />
                </li>
              ))}
            </Group>
            <ul className="hidden grid-cols-3 gap-3 lg:grid xl:grid-cols-5">
              {places.map(({ key, ...place }) => (
                <li key={key} className="flex min-w-0">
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
