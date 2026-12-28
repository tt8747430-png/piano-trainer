import { useTranslation } from 'react-i18next'
import { PATTERN_FEELS, PATTERN_TEXTURES } from '@/entities/pattern'
import { STAGES } from '@/entities/step'
import { useSetSearch } from '@/shared/lib'
import { Choice, FilteredSearch, filterOf, type SearchFilter } from '@piano/ui'
import {
  ALL,
  FAVOURITES,
  RECENT,
  HIDDEN,
  KEY_MODES,
  LIBRARY_FILTERS_OFF,
  PERSONAL,
  PRACTICE_SORTS,
  type LibraryGroup,
  type LibraryShown,
  type PracticeLibraryView,
  type GroupWord,
  type LibraryKind,
} from '@/features/manage-items'

export function PracticeLibrarySearch({
  kind,
  view,
  shown,
  groups,
  groupWord,
  levels,
  modes,
  facts,
  screen,
  names,
  personal,
  at,
}: {
  at: 'row' | 'bar' | 'under'
  kind: LibraryKind
  view: PracticeLibraryView
  shown: LibraryShown
  groups: readonly LibraryGroup[]
  groupWord: GroupWord
  levels: boolean
  modes: boolean
  facts: boolean
  screen: string
  names: Readonly<Record<string, string>>
  personal: boolean
}) {
  const { t } = useTranslation(['practice', 'common', 'music'])
  const set = useSetSearch<PracticeLibraryView>()
  const sorts = PRACTICE_SORTS.filter((sort) => levels || sort !== 'level')
  const sortName = (sort: (typeof PRACTICE_SORTS)[number]) =>
    sort === 'group' ? t('practice:library.sortManual') : t(`practice:library.table.${sort}`)
  const styles = groupWord === 'style'
  const placeName =
    view.place === FAVOURITES ||
    view.place === RECENT ||
    view.place === PERSONAL ||
    view.place === HIDDEN
      ? names[view.place]
      : groups.find((group) => group.id === view.place)?.name
  const placeChips = [
    ALL,
    FAVOURITES,
    ...((shown.counts[RECENT] ?? 0) > 0 ? [RECENT] : []),
    ...(personal ? [PERSONAL] : []),
  ]
  const placeChip = placeChips.includes(shown.place) ? shown.place : ALL
  const stages = STAGES.filter((stage) => shown.stages.includes(stage) || stage === view.stage)
  const styled = styles && groups.some((group) => group.id === view.place)
  const kept = shown.filtering ? shown.items.length : shown.scope
  const elsewhere =
    placeName !== undefined && !styled && shown.place !== ALL && !placeChips.includes(shown.place)
  const filters: readonly SearchFilter[] = [
    filterOf({
      id: 'sort',
      title: t('practice:library.sortBy'),
      value: view.sort,
      options: sorts.map((sort) => ({ value: sort, label: sortName(sort) })),
      onChange: (sort) => set({ sort }),
      counts: false,
    }),
    ...(levels
      ? [
          filterOf({
            id: 'stage',
            title: t('practice:library.table.level'),
            value: view.stage,
            any: 'any',
            options: [
              { value: 'any', label: t('practice:library.anyLevel') },
              ...stages.map((stage) => ({
                value: stage,
                label: t(`common:stage.${stage}`),
                count: shown.stageCounts[stage] ?? 0,
              })),
            ],
            onChange: (stage) => set({ stage }),
            chip: (level) => t('practice:library.chipLevel', { level }),
          }),
        ]
      : []),
    ...(modes
      ? [
          filterOf({
            id: 'mode',
            title: t('practice:progressions.mode.label'),
            value: view.mode,
            any: 'any',
            options: [
              { value: 'any', label: t('practice:library.anyMode') },
              ...KEY_MODES.map((mode) => ({
                value: mode,
                label: t(`practice:library.keyMode.${mode}`),
                count: shown.modeCounts[mode],
              })),
            ],
            onChange: (mode) => set({ mode }),
          }),
        ]
      : []),
    ...(facts
      ? [
          filterOf({
            id: 'texture',
            title: t('practice:library.texture.label'),
            value: view.texture,
            any: 'any',
            options: [
              { value: 'any', label: t('practice:library.texture.any') },
              ...PATTERN_TEXTURES.map((texture) => ({
                value: texture,
                label: t(`practice:library.texture.${texture}`),
                count: shown.textureCounts[texture],
              })),
            ],
            onChange: (texture) => set({ texture }),
          }),
          filterOf({
            id: 'feel',
            title: t('practice:library.feel.label'),
            value: view.feel,
            any: 'any',
            options: [
              { value: 'any', label: t('practice:library.feel.any') },
              ...PATTERN_FEELS.map((feel) => ({
                value: feel,
                label: t(`practice:library.feel.${feel}`),
                count: shown.feelCounts[feel],
              })),
            ],
            onChange: (feel) => set({ feel }),
          }),
        ]
      : []),
    ...(styles
      ? [
          filterOf({
            id: 'style',
            title: t('practice:library.table.style'),
            value: styled ? view.place : ALL,
            any: ALL,
            options: [
              { value: ALL, label: t('practice:library.anyStyle') },
              ...groups.map((group) => ({ value: group.id, label: group.name })),
            ],
            onChange: (place) => set({ place }),
          }),
        ]
      : []),
    ...(elsewhere
      ? [
          {
            id: 'place',
            on: true,
            counts: true,
            chip: placeName,
            field: null,
            off: () => set({ place: ALL }),
          },
        ]
      : []),
  ]
  return (
    <FilteredSearch
      at={at}
      search={{
        value: view.q,
        onChange: (q) => set({ q }),
        label: t(`practice:library.kinds.${kind}.search`),
        hint: t('practice:library.searchHint'),
        screen,
      }}
      filters={filters}
      showLabel={
        kept > 0
          ? t(`practice:library.kinds.${kind}.show`, { count: kept })
          : t('practice:library.showNone')
      }
      onClear={() => set({ q: '', ...LIBRARY_FILTERS_OFF, ...(styled ? { place: ALL } : {}) })}
      hidden={{
        shown: shown.items.length,
        count: shown.filtering ? shown.scope - shown.items.length : 0,
      }}
    >
      <Choice
        look="chips"
        label={t('practice:library.placesLabel')}
        value={placeChip}
        options={placeChips.map((value) => ({
          value,
          label: value === ALL ? t('practice:library.all') : (names[value] ?? ''),
        }))}
        onChange={(place) => set({ place })}
      />
    </FilteredSearch>
  )
}
