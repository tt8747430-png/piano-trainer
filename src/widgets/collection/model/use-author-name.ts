import { useTranslation } from 'react-i18next'
import type { PublicEntry } from '@/shared/api/public-library'

export function useAuthorName(entry: Pick<PublicEntry, 'authorName'>): string {
  const { t } = useTranslation('songs')
  return entry.authorName || t('explore.learner')
}
