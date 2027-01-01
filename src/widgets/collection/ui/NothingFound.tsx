import { ListFilter, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { useSearchPalette } from '@/shared/lib'
import { Button, StatusMessage } from '@piano/ui'

export function NothingFound({
  title,
  description,
  query,
  filtered = false,
  onClear,
}: {
  title: string
  description?: string | undefined
  query: string
  filtered?: boolean
  onClear: () => void
}) {
  const { t } = useTranslation('common')
  const palette = useSearchPalette()
  const searched = query.trim()
  return (
    <StatusMessage
      kind="no-match"
      icon={searched ? undefined : ListFilter}
      title={title}
      description={description}
      action={
        <>
          {searched ? (
            <Button
              tone="outline"
              size="large"
              icon={Search}
              onClick={() => palette.open(searched)}
            >
              {t('searchEverything')}
            </Button>
          ) : null}
          <Button tone="outline" size="large" onClick={onClear}>
            {t(searched && !filtered ? 'clearSearch' : 'library.clearFilters')}
          </Button>
        </>
      }
    />
  )
}
