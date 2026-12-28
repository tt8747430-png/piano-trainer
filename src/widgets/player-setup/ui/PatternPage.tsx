import { STAGES, type Stage } from '@/entities/step'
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
  PRACTICE_SORTS,
} from '@/features/manage-items'
import { usePlayback } from '@/shared/lib/services'
import { Choice, Group, Row, ReservedHeight, Button, FilteredSearch, filterOf } from '@piano/ui'
import { patternSample } from '@/features/playback'
import { foldsOpen, patternFolds } from '../model/pattern-folds'
import { usePatternLibrary } from '../model/use-pattern-library'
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
}: {
  value: PatternChoice
  fit: PatternFit
  view: PracticeLibraryView
  onView: (change: Partial<PracticeLibraryView>) => void
  onChoose: (pattern: PatternChoice) => void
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
  const sortName = (sort: PracticeLibraryView['sort']) =>
    t(sort === 'group' ? 'practice:library.table.book' : `practice:library.table.${sort}`)
  const choose = (pattern: PatternChoice, id?: string) => {
    if (id) markPracticeUsed(store, 'accompaniment', id)
    onChoose(pattern)
  }
  return (
    <div ref={page} className="flex flex-col gap-3">
      <FilteredSearch
        at="row"
        search={{
          value: view.q,
          onChange: (q) => onView({ q }),
          label: t('player:patternSheet.search'),
        }}
        filters={[
          filterOf({
            id: 'sort',
            title: t('practice:library.sortBy'),
            value: view.sort,
            options: PRACTICE_SORTS.map((sort) => ({ value: sort, label: sortName(sort) })),
            onChange: (sort) => onView({ sort }),
            counts: false,
          }),
          filterOf<Stage | 'any'>({
            id: 'stage',
            title: t('practice:library.table.level'),
            value: view.stage,
            any: 'any',
            options: [
              { value: 'any', label: t('practice:library.anyLevel') },
              ...STAGES.filter((stage) => shown.stages.includes(stage) || stage === view.stage).map(
                (stage) => ({
                  value: stage,
                  label: t(`common:stage.${stage}`),
                  count: shown.stageCounts[stage] ?? 0,
                }),
              ),
            ],
            onChange: (stage) => onView({ stage }),
          }),
        ]}
        showLabel={
          shown.items.length > 0
            ? t('practice:library.kinds.accompaniment.show', { count: shown.items.length })
            : t('practice:library.showNone')
        }
        onClear={() => onView({ stage: 'any', sort: 'group' })}
      >
        <Choice
          look="chips"
          label={t('practice:library.placesLabel')}
          value={places.includes(shown.place) ? shown.place : ALL}
          options={places.map((id) => ({ value: id, label: placeName(id) }))}
          onChange={(place) => onView({ place })}
        />
      </FilteredSearch>
      {fit.methodCodes ? (
        <Group>
          <Row
            {...CHOSEN_HOOK.when(value === 'chart')}
            aria-pressed={value === 'chart'}
            className="aria-pressed:bg-chosen aria-pressed:text-chosen-foreground aria-pressed:ring-2 aria-pressed:ring-chosen-edge aria-pressed:ring-inset"
            title={t('player:fromChart')}
            onClick={() => choose('chart')}
          />
        </Group>
      ) : null}
      <ReservedHeight held={view.q.trim() !== ''} className="flex flex-col gap-3">
        {folds.length > 1 ? (
          <div className="mx-0.5 -mt-3 -mb-3.5 flex justify-end">
            <Button
              tone="link"
              onClick={() =>
                setOpened({
                  ...opened,
                  ...Object.fromEntries(folds.map((fold) => [key(fold.id), !anyOpen])),
                })
              }
            >
              {t(anyOpen ? 'player:patternSheet.closeAll' : 'player:patternSheet.openAll')}
            </Button>
          </div>
        ) : null}
        {folds.length === 0 ? (
          <p className="px-4 py-7 text-center text-sm text-muted-foreground">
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
      </ReservedHeight>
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
