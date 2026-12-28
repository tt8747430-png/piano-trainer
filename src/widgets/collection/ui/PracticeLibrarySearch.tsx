import { useTranslation } from 'react-i18next'
import { PATTERN_FEELS, PATTERN_TEXTURES } from '@/entities/pattern'
import { STAGES } from '@/entities/step'
import { useSetSearch } from '@/shared/lib'
import { ActiveFilterChips, FilterSheet, SearchField, Choice, type ActiveFilter } from '@piano/ui'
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
  libraryFiltersOn,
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
  const chips: (ActiveFilter | null)[] = [
    view.stage === 'any'
      ? null
      : {
          id: 'stage',
          name: t('practice:library.chipLevel', {
            level: t(`common:stage.${view.stage}`),
          }),
          off: () => set({ stage: 'any' }),
        },
    view.mode === 'any'
      ? null
      : {
          id: 'mode',
          name: t(`practice:library.keyMode.${view.mode}`),
          off: () => set({ mode: 'any' }),
        },
    view.texture === 'any'
      ? null
      : {
          id: 'texture',
          name: t(`practice:library.texture.${view.texture}`),
          off: () => set({ texture: 'any' }),
        },
    view.feel === 'any'
      ? null
      : {
          id: 'feel',
          name: t(`practice:library.feel.${view.feel}`),
          off: () => set({ feel: 'any' }),
        },
    shown.place === ALL || placeName === undefined || placeChips.includes(shown.place)
      ? null
      : { id: 'place', name: placeName, off: () => set({ place: ALL }) },
  ]
  const count = libraryFiltersOn(view, groups, groupWord)
  const kept = shown.filtering ? shown.items.length : shown.scope
  const box = (
    <div className="flex items-center gap-2">
      <div className={at === 'bar' ? 'w-48 @5xl/head:w-72' : 'min-w-0 flex-1'}>
        <SearchField
          value={view.q}
          onChange={(q) => set({ q })}
          label={t(`practice:library.kinds.${kind}.search`)}
          hint={t('practice:library.searchHint')}
          screen={screen}
        />
      </div>
      <FilterSheet
        sorted
        activeCount={count}
        onClear={() =>
          set(styles && count > 0 ? { ...LIBRARY_FILTERS_OFF, place: ALL } : LIBRARY_FILTERS_OFF)
        }
        resultLabel={
          kept > 0
            ? t(`practice:library.kinds.${kind}.show`, { count: kept })
            : t('practice:library.showNone')
        }
      >
        <Choice
          look="chips"
          field="fold"
          label={t('practice:library.sortBy')}
          value={view.sort}
          options={sorts.map((sort) => ({ value: sort, label: sortName(sort) }))}
          onChange={(sort) => set({ sort })}
        />
        {levels ? (
          <Choice
            look="chips"
            field="fold"
            label={t('practice:library.table.level')}
            value={view.stage}
            options={[
              { value: 'any', label: t('practice:library.anyLevel') },
              ...stages.map((stage) => ({
                value: stage,
                label: t(`common:stage.${stage}`),
                count: shown.stageCounts[stage] ?? 0,
              })),
            ]}
            onChange={(stage) => set({ stage })}
          />
        ) : null}
        {modes ? (
          <Choice
            look="chips"
            field="fold"
            label={t('practice:progressions.mode.label')}
            value={view.mode}
            options={[
              { value: 'any', label: t('practice:library.anyMode') },
              ...KEY_MODES.map((mode) => ({
                value: mode,
                label: t(`practice:library.keyMode.${mode}`),
                count: shown.modeCounts[mode],
              })),
            ]}
            onChange={(mode) => set({ mode })}
          />
        ) : null}
        {facts ? (
          <>
            <Choice
              look="chips"
              field="fold"
              label={t('practice:library.texture.label')}
              value={view.texture}
              options={[
                { value: 'any', label: t('practice:library.texture.any') },
                ...PATTERN_TEXTURES.map((texture) => ({
                  value: texture,
                  label: t(`practice:library.texture.${texture}`),
                  count: shown.textureCounts[texture],
                })),
              ]}
              onChange={(texture) => set({ texture })}
            />
            <Choice
              look="chips"
              field="fold"
              label={t('practice:library.feel.label')}
              value={view.feel}
              options={[
                { value: 'any', label: t('practice:library.feel.any') },
                ...PATTERN_FEELS.map((feel) => ({
                  value: feel,
                  label: t(`practice:library.feel.${feel}`),
                  count: shown.feelCounts[feel],
                })),
              ]}
              onChange={(feel) => set({ feel })}
            />
          </>
        ) : null}
        {styles ? (
          <Choice
            look="chips"
            field="fold"
            label={t('practice:library.table.style')}
            value={groups.some((group) => group.id === view.place) ? view.place : ALL}
            options={[
              { value: ALL, label: t('practice:library.anyStyle') },
              ...groups.map((group) => ({ value: group.id, label: group.name })),
            ]}
            onChange={(place) => set({ place })}
          />
        ) : null}
      </FilterSheet>
    </div>
  )
  if (at === 'bar') return box
  return (
    <div className="flex flex-col gap-3 empty:hidden">
      {at === 'row' ? box : null}
      <Choice
        look="chips"
        label={t('practice:library.placesLabel')}
        value={placeChip}
        scroll
        options={placeChips.map((value) => ({
          value,
          label: value === ALL ? t('practice:library.all') : (names[value] ?? ''),
        }))}
        onChange={(place) => set({ place })}
      />
      <ActiveFilterChips chips={chips.filter((chip) => chip !== null)} />
    </div>
  )
}
