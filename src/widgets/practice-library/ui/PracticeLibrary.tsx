import { selectRecent, usePracticeLibrary } from '@/entities/practice-library'
import { useFold } from '@/features/fold-section'
import { useDeferredValue, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { cn, useMediaQuery, useSetSearch, LAPTOP } from '@/shared/lib'
import {
  FilteredNotice,
  FoldSection,
  GROUPED_LIST,
  ScreenHeader,
  type ScreenHeaderProps,
  ShowAll,
} from '@/shared/ui'
import {
  FAVOURITES,
  RECENT,
  HIDDEN,
  libraryShown,
  MINE,
  type LibraryGroup,
  type LibraryItem,
  type PracticeLibraryView,
  type ShownSection,
} from '../model/library-view'
import { libraryFoldId, type GroupWord, type LibraryKind } from '../model/library-words'
import { useArrangedLibrary, type ArrangeSheet } from '../model/use-arranged-library'
import { ArrangeList } from './ArrangeList'
import { ArrangeSheets } from './ArrangeSheets'
import { LibraryEmpty } from './LibraryEmpty'
import { LibraryRow } from './LibraryRow'
import { LibrarySearch } from './LibrarySearch'
import { LibraryTable, type TableColumns } from './LibraryTable'

const FOLDED = 5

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
  const [open, setOpen] = useState(false)
  const fold = useFold(foldId)
  const folded = folds && !open && section.items.length > FOLDED
  return (
    <FoldSection
      title={section.name}
      count={section.items.length}
      fold={fold}
      className="gap-3 pt-1.5"
    >
      <ul className={GROUPED_LIST}>
        {(folded ? section.items.slice(0, FOLDED) : section.items).map((item) => (
          <LibraryRow key={item.id} item={item} />
        ))}
      </ul>
      {folded ? (
        <ShowAll
          label={t('library.showAll', { count: section.items.length })}
          onClick={() => setOpen(true)}
        />
      ) : null}
    </FoldSection>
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
  mine,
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
  mine?: { empty: ReactNode }
  screen: string
  editing?: boolean
}) {
  const { t } = useTranslation(['practice', 'common'])
  const locale = useLocale()
  const wide = useMediaQuery(LAPTOP)
  const set = useSetSearch<PracticeLibraryView>()
  const q = useDeferredValue(view.q)
  const recent = usePracticeLibrary(selectRecent(kind))
  const names = {
    [RECENT]: t('practice:library.recent'),
    [FAVOURITES]: t('common:library.favourites'),
    [MINE]: t('practice:library.mine'),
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
    { groups: arranged.groups, mine: mine !== undefined, compare: collator.compare, names, recent },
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
    screen,
    names,
    mine: mine !== undefined,
  }
  const bar = (
    <ScreenHeader
      {...header}
      tools={
        wide ? (
          <>
            <div inert={editing} className={cn('contents', editing && '*:opacity-50')}>
              <LibrarySearch at="bar" {...search} />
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
        <LibrarySearch at={wide ? 'under' : 'row'} {...search} />
      </div>
      <FilteredNotice
        shown={shown.items.length}
        hidden={shown.filtering ? shown.scope - shown.items.length : 0}
        onClear={() => set({ q: '', stage: 'any', mode: 'any' })}
      />
      {editing ? (
        <ArrangeList
          kind={kind}
          places={arranged.places}
          items={arranged.items}
          onSheet={setSheet}
          table={wide ? { levels, columns } : undefined}
        />
      ) : shown.items.length === 0 ? (
        <LibraryEmpty
          kind={kind}
          view={view}
          place={shown.place}
          filtering={shown.filtering}
          mine={mine?.empty}
        />
      ) : wide ? (
        <LibraryTable kind={kind} sections={shown.sections} levels={levels} columns={columns} />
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
