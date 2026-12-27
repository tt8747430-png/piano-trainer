import { useTranslation } from 'react-i18next'
import { PATTERN_FEELS, PATTERN_TEXTURES } from '@/entities/pattern'
import { STAGES } from '@/entities/step'
import { useSetSearch } from '@/shared/lib'
import {
  FilterChips,
  FilterChoice,
  FilterFoot,
  FilterGroup,
  FilterSheet,
  SearchField,
  Choice,
  type FilterChipOn,
} from '@/shared/ui'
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

export function LibrarySearch({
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
  const chips: (FilterChipOn | null)[] = [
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
        count={count}
        foot={(close) => (
          <FilterFoot
            on={count > 0}
            onClear={() =>
              set(
                styles && count > 0 ? { ...LIBRARY_FILTERS_OFF, place: ALL } : LIBRARY_FILTERS_OFF,
              )
            }
            show={
              kept > 0
                ? t(`practice:library.kinds.${kind}.show`, { count: kept })
                : t('practice:library.showNone')
            }
            onShow={close}
          />
        )}
      >
        <FilterGroup title={t('practice:library.sortBy')}>
          {sorts.map((sort) => (
            <FilterChoice key={sort} pressed={view.sort === sort} onPress={() => set({ sort })}>
              {sortName(sort)}
            </FilterChoice>
          ))}
        </FilterGroup>
        {levels ? (
          <FilterGroup title={t('practice:library.table.level')}>
            <FilterChoice pressed={view.stage === 'any'} onPress={() => set({ stage: 'any' })}>
              {t('practice:library.anyLevel')}
            </FilterChoice>
            {stages.map((stage) => (
              <FilterChoice
                key={stage}
                pressed={view.stage === stage}
                onPress={() => set({ stage })}
                count={shown.stageCounts[stage] ?? 0}
              >
                {t(`common:stage.${stage}`)}
              </FilterChoice>
            ))}
          </FilterGroup>
        ) : null}
        {modes ? (
          <FilterGroup title={t('practice:progressions.mode.label')}>
            <FilterChoice pressed={view.mode === 'any'} onPress={() => set({ mode: 'any' })}>
              {t('practice:library.anyMode')}
            </FilterChoice>
            {KEY_MODES.map((mode) => (
              <FilterChoice
                key={mode}
                pressed={view.mode === mode}
                onPress={() => set({ mode })}
                count={shown.modeCounts[mode]}
              >
                {t(`practice:library.keyMode.${mode}`)}
              </FilterChoice>
            ))}
          </FilterGroup>
        ) : null}
        {facts ? (
          <>
            <FilterGroup title={t('practice:library.texture.label')}>
              <FilterChoice
                pressed={view.texture === 'any'}
                onPress={() => set({ texture: 'any' })}
              >
                {t('practice:library.texture.any')}
              </FilterChoice>
              {PATTERN_TEXTURES.map((texture) => (
                <FilterChoice
                  key={texture}
                  pressed={view.texture === texture}
                  onPress={() => set({ texture })}
                  count={shown.textureCounts[texture]}
                >
                  {t(`practice:library.texture.${texture}`)}
                </FilterChoice>
              ))}
            </FilterGroup>
            <FilterGroup title={t('practice:library.feel.label')}>
              <FilterChoice pressed={view.feel === 'any'} onPress={() => set({ feel: 'any' })}>
                {t('practice:library.feel.any')}
              </FilterChoice>
              {PATTERN_FEELS.map((feel) => (
                <FilterChoice
                  key={feel}
                  pressed={view.feel === feel}
                  onPress={() => set({ feel })}
                  count={shown.feelCounts[feel]}
                >
                  {t(`practice:library.feel.${feel}`)}
                </FilterChoice>
              ))}
            </FilterGroup>
          </>
        ) : null}
        {styles ? (
          <FilterGroup title={t('practice:library.table.style')}>
            <FilterChoice
              pressed={!groups.some((group) => group.id === view.place)}
              onPress={() => set({ place: ALL })}
            >
              {t('practice:library.anyStyle')}
            </FilterChoice>
            {groups.map((group) => (
              <FilterChoice
                key={group.id}
                pressed={view.place === group.id}
                onPress={() => set({ place: group.id })}
              >
                {group.name}
              </FilterChoice>
            ))}
          </FilterGroup>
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
      <FilterChips chips={chips.filter((chip) => chip !== null)} />
    </div>
  )
}
