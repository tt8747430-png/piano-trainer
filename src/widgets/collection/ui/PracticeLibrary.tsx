import { selectRecent, usePracticeLibrary } from '@/entities/practice-library'
import { useFold } from '@/features/preferences'
import { useDeferredValue, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { cn, useMediaQuery, LAPTOP, WIDE, useLocale } from '@piano/ui/lib'
import { createVisitState, useSetSearch } from '@/shared/lib'
import { HiddenByFilters, Group, ShowAll, ScreenHeader, type ScreenHeaderProps } from '@piano/ui'
import {
  FAVOURITES,
  RECENT,
  HIDDEN,
  libraryShown,
  PERSONAL,
  type LibraryGroup,
  type LibraryItem,
  type PracticeLibraryView,
  type ShownSection,
  libraryFoldId,
  type GroupWord,
  type LibraryKind,
  LIBRARY_FILTERS_OFF,
  useArrangedLibrary,
  type ArrangeSheet,
} from '@/features/manage-items'
import { ArrangeList } from './ArrangeList'
import { ArrangeSheets } from './ArrangeSheets'
import { PracticeLibraryEmpty } from './PracticeLibraryEmpty'
import { LibraryRow } from './LibraryRow'
import { PracticeLibrarySearch } from './PracticeLibrarySearch'
import { PracticeTable, type TableColumns } from './PracticeTable'

const FOLDED = 5

const useRecent = createVisitState<readonly string[]>()
const useOpened = createVisitState<boolean>()

function Section({
  section,
  folds,
  foldId,
}: {
  section: ShownSection
  folds: boolean
  foldId: string
}) {
  const { t } = useTranslation('practice')
  const [open, setOpen] = useOpened(foldId, false)
  const fold = useFold(foldId)
  const folded = folds && !open && section.items.length > FOLDED
  return (
    <Group
      level="section"
      surface="bare"
      title={section.name}
      count={section.items.length}
      fold={fold}
    >
      <Group list size="place">
        {(folded ? section.items.slice(0, FOLDED) : section.items).map((item) => (
          <LibraryRow key={item.id} item={item} />
        ))}
      </Group>
      {folded ? (
        <ShowAll
          label={t('library.showAll', { count: section.items.length })}
          onClick={() => setOpen(true)}
        />
      ) : null}
    </Group>
  )
}

export function PracticeLibrary({
  kind,
  view,
  items,
  groups,
  groupWord,
  levels,
  columns,
  personal,
  screen,
  header,
  editing = false,
}: {
  header: ScreenHeaderProps
  kind: LibraryKind
  view: PracticeLibraryView
  items: readonly LibraryItem[]
  groups: readonly LibraryGroup[]
  groupWord: GroupWord
  levels: boolean
  columns: TableColumns
  personal?: { empty: ReactNode }
  screen: string
  editing?: boolean
}) {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const laptop = useMediaQuery(LAPTOP)
  const wide = useMediaQuery(WIDE)
  const set = useSetSearch<PracticeLibraryView>()
  const q = useDeferredValue(view.q)
  const [recent] = useRecent(kind, usePracticeLibrary(selectRecent(kind)))
  const names = {
    [RECENT]: t('practice:library.recent'),
    [FAVOURITES]: t('common:library.favourites'),
    [PERSONAL]: t('practice:library.personal'),
    [HIDDEN]: t('practice:library.hidden'),
  }
  const [sheet, setSheet] = useState<ArrangeSheet | null>(null)
  const arranged = useArrangedLibrary({ kind, items, groups, onSheet: setSheet })
  const sheets = (
    <ArrangeSheets
      sheet={sheet}
      onClose={() => setSheet(null)}
      kind={kind}
      places={arranged.places}
      placeOf={(id) => arranged.items.find((item) => item.id === id)?.group ?? ''}
    />
  )
  const collator = new Intl.Collator(locale)
  const shown = libraryShown(
    arranged.items,
    { ...view, q },
    {
      groups: arranged.groups,
      personal: personal !== undefined,
      compare: collator.compare,
      names,
      recent,
    },
  )
  const narrowed = shown.filtering || shown.place !== 'all'
  const search = {
    kind,
    view,
    shown,
    groups: arranged.groups,
    groupWord,
    levels,
    modes: items.some((item) => item.modes !== undefined),
    facts: items.some((item) => item.feel !== undefined),
    screen,
    names,
    personal: personal !== undefined,
  }
  const bar = (
    <ScreenHeader
      {...header}
      tools={
        wide ? (
          <>
            <div inert={editing} className={cn('contents', editing && '*:opacity-50')}>
              <PracticeLibrarySearch at="bar" {...search} />
            </div>
            {header.tools}
          </>
        ) : (
          header.tools
        )
      }
    />
  )
  const body = (
    <div className="flex min-w-0 flex-col gap-4 max-lg:-mt-2">
      <div
        inert={editing}
        className={cn('flex flex-col gap-4 empty:hidden', editing && 'opacity-50')}
      >
        <PracticeLibrarySearch at={wide ? 'under' : 'row'} {...search} />
      </div>
      <HiddenByFilters
        shown={shown.items.length}
        hidden={shown.filtering ? shown.scope - shown.items.length : 0}
        onClear={() => set({ q: '', ...LIBRARY_FILTERS_OFF })}
      />
      {editing ? (
        <ArrangeList
          kind={kind}
          places={arranged.places}
          items={arranged.items}
          onSheet={setSheet}
          table={laptop ? { levels, columns } : undefined}
        />
      ) : shown.items.length === 0 ? (
        <PracticeLibraryEmpty
          kind={kind}
          view={view}
          place={shown.place}
          filtering={shown.filtering}
          personal={personal?.empty}
        />
      ) : laptop ? (
        <PracticeTable
          kind={kind}
          sections={shown.sections}
          levels={levels}
          columns={columns}
          sorting={{ sort: view.sort, onSort: (sort) => set({ sort }) }}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {shown.sections.map((section) => (
            <Section
              key={section.id}
              section={section}
              folds={!narrowed}
              foldId={libraryFoldId(kind, section.id)}
            />
          ))}
        </div>
      )}
    </div>
  )
  return (
    <>
      {bar}
      {body}
      {sheets}
    </>
  )
}
