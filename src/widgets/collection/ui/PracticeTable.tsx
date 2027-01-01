import { ItemPicture } from '@piano/ui/music'
import { ActionMenu, ItemTable, FavouriteButton, PlayButton, type ItemColumn } from '@piano/ui'
import { setSectionFolded } from '@/features/preferences'
import { selectSectionFolded, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { useTranslation } from 'react-i18next'
import { unbroken } from '@piano/ui/lib'
import {
  type LibraryItem,
  type ShownSection,
  libraryFoldId,
  type LibraryKind,
  type PracticeLibraryView,
} from '@/features/manage-items'
import { useListenAction } from './use-listen-action'
import { columnWidths, type TableColumns } from './table-columns'

type PracticeSort = PracticeLibraryView['sort']

export interface PracticeSorting {
  readonly sort: PracticeSort
  readonly onSort: (sort: PracticeSort) => void
}

function ItemName({ item }: { item: LibraryItem }) {
  return (
    <>
      <ItemPicture picture={item.picture} size="row" />
      <span className="line-clamp-3 min-w-0 text-sm/tight font-semibold wrap-break-word">
        {unbroken(item.name)}
      </span>
    </>
  )
}

function ItemControls({ item }: { item: LibraryItem }) {
  const { t } = useTranslation('common')
  const favourite = item.actions.find((action) => action.key === 'favourite')
  const listen = useListenAction(item)
  return (
    <>
      {item.trailing}
      {favourite ? (
        <FavouriteButton on={item.favourite} onToggle={() => favourite.onSelect()} />
      ) : null}
      <ActionMenu
        label={t('library.moreOf', { name: item.name })}
        actions={[...listen, ...item.actions]}
      />
    </>
  )
}

export function PracticeTable({
  kind,
  sections,
  levels,
  columns,
  sorting,
}: {
  kind: LibraryKind
  sections: readonly ShownSection[]
  levels: boolean
  columns: TableColumns
  sorting: PracticeSorting
}) {
  const { t } = useTranslation(['practice', 'common'])
  const store = useSettingsStoreApi()
  const settings = useSettings((state) => state)
  const third: readonly ItemColumn<LibraryItem, PracticeSort>[] = levels
    ? [
        {
          id: 'level',
          label: t('practice:library.table.level'),
          width: 'w-(--third-width)',
          sort: 'level',
          cell: (item) => (item.stage ? t(`common:stage.${item.stage}`) : null),
        },
      ]
    : columns.third
      ? [
          {
            id: 'third',
            label: columns.third,
            width: 'w-(--third-width)',
            cell: (item) => <span className="block truncate">{item.third}</span>,
          },
        ]
      : []
  return (
    <div className="@container" style={columnWidths(columns.shares)}>
      <ItemTable<LibraryItem, PracticeSort>
        label={t('practice:library.rows')}
        columns={[
          {
            id: 'name',
            label: columns.name,
            width: 'w-(--name-width)',
            sort: 'name',
            cell: (item) => <ItemName item={item} />,
          },
          {
            id: 'second',
            label: columns.second,
            cell: (item) => (
              <span className="line-clamp-2 wrap-break-word">
                {unbroken(item.extra ?? item.detail ?? '')}
              </span>
            ),
          },
          ...third,
        ]}
        groups={sections.map((section) => {
          const id = libraryFoldId(kind, section.id)
          const folded = selectSectionFolded(id)(settings)
          return {
            id: section.id,
            name: section.name,
            count: section.items.length,
            fold: { open: !folded, toggle: () => setSectionFolded(store, id, !folded) },
            rows: section.items,
            empty: t('practice:library.edit.emptyPlace'),
          }
        })}
        nameOf={(item) => item.name}
        rowLink={(item) => item.link}
        sorting={{
          by: sorting.sort,
          direction: 'ascending',
          onSort: (by) => sorting.onSort(by === sorting.sort ? 'group' : by),
        }}
        {...(sections.some(({ items }) => items.some(({ sample }) => sample))
          ? {
              pointedAction: ({ name, sample }) =>
                sample ? (
                  <PlayButton
                    label={t('common:library.listenTo', { name })}
                    title={t(sample.playing ? 'common:stop' : 'common:library.listen')}
                    playing={sample.playing}
                    onPlay={sample.toggle}
                  />
                ) : null,
            }
          : {})}
        rowActions={(item) => <ItemControls item={item} />}
      />
    </div>
  )
}
