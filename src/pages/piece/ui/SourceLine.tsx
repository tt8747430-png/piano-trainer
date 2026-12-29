import { useTranslation } from 'react-i18next'
import { unbroken } from '@piano/ui/lib'
import { bookOf } from '@/entities/book'
import type { Source } from '@/entities/piece'

export function SourceLine({ source }: { source: Source }) {
  const { t } = useTranslation('piece')
  const parts = [
    bookOf(source.book)?.title ?? null,
    source.number === undefined ? null : t('source.number', { n: source.number }),
    source.page === undefined ? null : t('source.page', { n: source.page }),
  ].filter((part): part is string => part !== null)
  return <p className="text-sm text-muted-foreground">{unbroken(parts.join(' · '))}</p>
}
