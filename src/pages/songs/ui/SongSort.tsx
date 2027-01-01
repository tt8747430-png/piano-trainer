import { ArrowUpDown } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { LIBRARY_SORTS } from '@/entities/library'
import { ActionMenu, Button } from '@piano/ui'
import type { LibraryPage } from '../model/use-library-page'
import { sortWays } from './sort-ways'

export function SongSort({ page, named = false }: { page: LibraryPage; named?: boolean }) {
  const { t } = useTranslation(['songs', 'common'])
  const current = t(`sort.${page.sort}`)
  const label = t('common:labelled', { label: t('sort.label'), value: current })
  return (
    <ActionMenu
      label={label}
      align="end"
      button={
        named ? (
          <Button tone="link" icon={ArrowUpDown} label={label}>
            {current}
          </Button>
        ) : (
          <Button tone="ghost" icon={ArrowUpDown} label={label} />
        )
      }
      actions={[
        ...LIBRARY_SORTS.filter((sort) => sort !== 'playlist' || !page.atHome).map((sort) => ({
          key: sort,
          label: t(`sort.${sort}`),
          chosen: sort === page.sort,
          onSelect: () => page.setSort(sort),
        })),
        ...sortWays(page.sort).map(({ value, name }) => ({
          key: value,
          label: t(`sort.${name}`),
          group: 'direction',
          chosen: value === page.direction,
          onSelect: () => page.setDirection(value),
        })),
      ]}
    />
  )
}
