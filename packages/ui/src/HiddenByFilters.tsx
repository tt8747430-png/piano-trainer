import { ListFilter } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Button } from './primitives/button'

export function HiddenByFilters({
  shown,
  hidden,
  onClear,
}: {
  shown: number
  hidden: number
  onClear: () => void
}) {
  const { t } = useTranslation('common')
  if (hidden <= 0 || shown === 0) return null
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
      <p role="status" className="flex items-center gap-1.5 text-sm text-muted-foreground">
        <ListFilter aria-hidden className="size-4 shrink-0" />
        {t('library.filtered', { shown, total: shown + hidden })}
      </p>
      <Button variant="link" className="px-0" onClick={onClear}>
        {t('library.clearFilters')}
      </Button>
    </div>
  )
}
