import { useTranslation } from 'react-i18next'
import { FilterRow } from '@piano/ui'
import { written } from '../../model/code-of'
import { Live, Specimen } from '../Specimen'
import { exampleFilter } from './example-filter'

const LEVELS = ['easy', 'medium', 'hard'] as const
const SORTS = ['title', 'composer'] as const
const ANY = 'any'
interface Found {
  readonly level: (typeof LEVELS)[number] | typeof ANY
  readonly sort: (typeof SORTS)[number]
}
const FOUND: Found = { level: 'easy', sort: 'title' }

export function Filters() {
  const { t } = useTranslation('design')
  const filtersOf = (now: Found, set: (next: Found) => void) => [
    exampleFilter({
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
    exampleFilter({
      id: 'sort',
      title: t('words.sort'),
      value: now.sort,
      options: SORTS.map((value) => ({ value, label: t(`sorts.${value}`) })),
      onChange: (sort) => set({ ...now, sort }),
    }),
  ]
  return (
    <Specimen name="FilterRow">
      <Live start={FOUND} wide>
        {(now, set) => (
          <FilterRow
            filters={filtersOf(now, set)}
            onClear={written(() => set({ ...now, level: ANY }), `() => setLevel('${ANY}')`)}
            {...(now.level === ANY ? {} : { hidden: { shown: 4, count: 20 } })}
          />
        )}
      </Live>
    </Specimen>
  )
}
