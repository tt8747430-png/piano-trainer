import { useTranslation } from 'react-i18next'
import { FilteredSearch, filterOf } from '@piano/ui'
import { written } from '../../model/code-of'
import { Live, Specimen } from '../Specimen'

const LEVELS = ['easy', 'medium', 'hard'] as const
const SORTS = ['title', 'composer'] as const
const ANY = 'any'
interface Found {
  readonly query: string
  readonly level: (typeof LEVELS)[number] | typeof ANY
  readonly sort: (typeof SORTS)[number]
}
const FOUND: Found = { query: '', level: 'easy', sort: 'title' }

const LEVEL_CODE =
  "filterOf({ id: 'level', title: 'Level', value: level, any: 'any', options: levels, onChange: setLevel })"
const SORT_CODE =
  "filterOf({ id: 'sort', title: 'Sort by', value: sort, options: sorts, onChange: setSort, counts: false })"

export function Filters() {
  const { t } = useTranslation('design')
  const filtersOf = (now: Found, set: (next: Found) => void) => [
    written(
      filterOf({
        id: 'level',
        title: t('words.level'),
        value: now.level,
        any: ANY,
        options: [
          { value: ANY, label: t('words.anyLevel') },
          ...LEVELS.map((value) => ({ value, label: t(`words.${value}`) })),
        ],
        onChange: (level) => set({ ...now, level }),
      }),
      LEVEL_CODE,
      filterOf,
    ),
    written(
      filterOf({
        id: 'sort',
        title: t('words.sort'),
        value: now.sort,
        options: SORTS.map((value) => ({ value, label: t(`sorts.${value}`) })),
        onChange: (sort) => set({ ...now, sort }),
        counts: false,
      }),
      SORT_CODE,
      filterOf,
    ),
  ]
  const searchOf = (now: Found, set: (next: Found) => void) => ({
    label: t('words.search'),
    value: now.query,
    onChange: (query: string) => set({ ...now, query }),
  })
  return (
    <Specimen name="FilteredSearch">
      <Live start={FOUND} wide>
        {(now, set) => (
          <FilteredSearch
            at="row"
            search={searchOf(now, set)}
            filters={filtersOf(now, set)}
            showLabel={t('words.show')}
            onClear={() => set({ ...now, level: ANY })}
            {...(now.level === ANY ? {} : { hidden: { shown: 4, count: 20 } })}
          />
        )}
      </Live>
      <Live start={FOUND} title={t('shows.inHeader')}>
        {(now, set) => (
          <FilteredSearch
            at="bar"
            search={searchOf(now, set)}
            filters={filtersOf(now, set)}
            showLabel={t('words.show')}
            onClear={() => set({ ...now, level: ANY })}
          />
        )}
      </Live>
      <Live start={FOUND} wide title={t('shows.underHeader')}>
        {(now, set) => (
          <FilteredSearch
            at="under"
            filters={filtersOf(now, set)}
            showLabel={t('words.show')}
            onClear={() => set({ ...now, level: ANY })}
            {...(now.level === ANY ? {} : { hidden: { shown: 4, count: 20 } })}
          />
        )}
      </Live>
    </Specimen>
  )
}
