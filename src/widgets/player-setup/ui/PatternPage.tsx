import { PAGE_TILES } from '@piano/ui/music'
import { Link } from '@tanstack/react-router'
import { Plus } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { methodBookOf } from '@/entities/book'
import {
  patternNeed,
  usePatternsRepository,
  useShelfName,
  type PatternChoice,
  type PatternFit,
} from '@/entities/pattern'
import { usePracticeLibraryStoreApi } from '@/entities/practice-library'
import {
  markPracticeUsed,
  ALL,
  FAVOURITES,
  PERSONAL,
  RECENT,
  type PracticeLibraryView,
} from '@/features/manage-items'
import { usePlayback } from '@/shared/lib/services'
import { Choice, FilterChips, Group, Row, HeldHeight, SearchField } from '@piano/ui'
import { patternSample } from '@/features/playback'
import { foldsOpen, patternFolds } from '../model/pattern-folds'
import { usePatternLibrary } from '../model/use-pattern-library'
import { FilterButton } from './FilterButton'
import { PatternFoldCard } from './PatternFoldCard'
import { PatternRow } from './PatternRow'
import { elementIn } from '@piano/ui/lib'
import { CHOSEN_HOOK } from './dom-hooks'

export function PatternPage({
  value,
  fit,
  view,
  onView,
  onChoose,
  onFilter,
}: {
  value: PatternChoice
  fit: PatternFit
  view: PracticeLibraryView
  onView: (change: Partial<PracticeLibraryView>) => void
  onChoose: (pattern: PatternChoice) => void
  onFilter: () => void
}) {
  const { t } = useTranslation(['player', 'practice', 'common'])
  const repository = usePatternsRepository()
  const shelfName = useShelfName()
  const store = usePracticeLibraryStoreApi()
  const playback = usePlayback<string>()
  const { groups, shown, patterns, names } = usePatternLibrary(view, value)
  const narrowed = shown.filtering || shown.place !== ALL || view.sort !== 'group'
  const folds = patternFolds(shown, view.sort, {
    names: {
      az: t('player:patternSheet.az'),
      ungraded: t('player:patternSheet.ungraded'),
      stage: (stage) => t(`common:stage.${stage}`),
    },
    partOf: (item) => {
      const pattern = patterns.get(item.id)
      return pattern && methodBookOf(item.group) !== undefined
        ? shelfName({ shelf: pattern.group })
        : null
    },
  })
  const [opened, setOpened] = useState<Readonly<Record<string, boolean>>>({})
  const key = (id: string) => `${narrowed ? 'narrowed' : 'whole'}:${id}`
  const isChosen = (item: { id: string }) => patterns.get(item.id)?.id === value
  const holdsChosen = (id: string) =>
    folds.some((fold) => fold.id === id && fold.parts.some((part) => part.rows.some(isChosen)))
  const chosenInSight = folds.some((fold) => foldsOpen(narrowed, fold.id) && holdsChosen(fold.id))
  const isOpen = (id: string) =>
    opened[key(id)] ?? (foldsOpen(narrowed, id) || (!chosenInSight && holdsChosen(id)))
  const anyOpen = folds.some((fold) => isOpen(fold.id))
  const page = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const chosen = elementIn(page.current, CHOSEN_HOOK.any, HTMLElement)
    chosen?.focus({ preventScroll: true })
    chosen?.scrollIntoView({ block: 'center' })
  }, [])
  const places = [ALL, FAVOURITES, RECENT, ...groups.map((group) => group.id), PERSONAL]
  const placeName = (id: string) =>
    id === ALL
      ? t('practice:library.all')
      : (names[id] ?? groups.find((group) => group.id === id)?.name ?? id)
  const choose = (pattern: PatternChoice, id?: string) => {
    if (id) markPracticeUsed(store, 'accompaniment', id)
    onChoose(pattern)
  }
  return (
    <div ref={page} className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className="min-w-0 flex-1">
          <SearchField
            value={view.q}
            onChange={(q) => onView({ q })}
            label={t('player:patternSheet.search')}
            surface="sheet"
          />
        </div>
        <FilterButton
          count={Number(view.stage !== 'any')}
          sorted={view.sort !== 'group'}
          onOpen={onFilter}
        />
      </div>
      <Choice
        look="chips"
        label={t('practice:library.placesLabel')}
        tone="honey"
        value={places.includes(shown.place) ? shown.place : ALL}
        options={places.map((id) => ({ value: id, label: placeName(id) }))}
        onChange={(place) => onView({ place })}
      />
      <FilterChips
        chips={
          view.stage === 'any'
            ? []
            : [
                {
                  id: 'stage',
                  name: t(`common:stage.${view.stage}`),
                  off: () => onView({ stage: 'any' }),
                },
              ]
        }
      />
      {fit.methodCodes ? (
        <button
          type="button"
          aria-pressed={value === 'chart'}
          {...CHOSEN_HOOK.when(value === 'chart')}
          onClick={() => choose('chart')}
          className="flex min-h-15 items-center rounded-control bg-card px-3 text-left text-subhead font-medium transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted focus-visible:-outline-offset-3 aria-pressed:bg-chosen-honey aria-pressed:font-bold"
        >
          {t('player:fromChart')}
        </button>
      ) : null}
      <HeldHeight held={view.q.trim() !== ''} className="flex flex-col gap-3">
        {folds.length > 1 ? (
          <div className="mx-0.5 -mt-3 -mb-3.5 flex justify-end">
            <button
              type="button"
              onClick={() =>
                setOpened({
                  ...opened,
                  ...Object.fromEntries(folds.map((fold) => [key(fold.id), !anyOpen])),
                })
              }
              className="min-h-11 rounded-control text-footnote font-semibold text-muted-foreground transition-colors duration-quick hover:duration-0 ease-out hover:text-foreground"
            >
              {t(anyOpen ? 'player:patternSheet.closeAll' : 'player:patternSheet.openAll')}
            </button>
          </div>
        ) : null}
        {folds.length === 0 ? (
          <p className="px-4 py-7 text-center text-subhead text-muted-foreground">
            {t('player:patternSheet.noMatch')}
          </p>
        ) : (
          <div className="flex flex-col gap-2.5">
            {folds.map((fold) => (
              <PatternFoldCard
                key={fold.id}
                fold={fold}
                open={isOpen(fold.id)}
                onToggle={() => setOpened({ ...opened, [key(fold.id)]: !isOpen(fold.id) })}
                row={(item) => {
                  const pattern = patterns.get(item.id)
                  if (!pattern) return null
                  const need = patternNeed(pattern, fit)
                  return (
                    <PatternRow
                      key={item.id}
                      item={item}
                      pattern={pattern}
                      chosen={pattern.id === value}
                      need={need ? t(`player:needs.${need}`) : null}
                      playing={playback.playing === item.id}
                      onChoose={() => choose(pattern.id, item.id)}
                      onListen={() =>
                        playback.toggle(item.id, () => patternSample(pattern, repository).sounds)
                      }
                      onFavourite={() =>
                        item.actions.find((action) => action.key === 'favourite')?.onSelect()
                      }
                    />
                  )
                }}
              />
            ))}
          </div>
        )}
      </HeldHeight>
      <Group>
        <Row
          as="link"
          title={t('player:makePattern')}
          icon={Plus}
          paint="grass"
          render={<Link to="/practice/accompaniment/patterns/new" />}
        />
        <Row
          as="link"
          title={t('player:allPatterns')}
          {...PAGE_TILES.patterns}
          render={<Link to="/practice/accompaniment" />}
        />
      </Group>
    </div>
  )
}
