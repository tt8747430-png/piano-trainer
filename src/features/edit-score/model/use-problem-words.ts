import { useTranslation } from 'react-i18next'
import { SOURCE_UNPUBLISHED, SOURCE_UNWRITABLE } from '@/shared/api/content-editing'
import type { NetFailed } from '@/shared/api/network'
import type { Unreadable } from './use-content-draft'

export function useProblemWords(unreadable?: string): (problem: NetFailed | Unreadable) => string {
  const { t } = useTranslation('editor')
  return (problem) => {
    if (problem.reason === 'unreadable') return unreadable ?? t('original.actionFailed')
    if (problem.reason === 'offline') return t('original.actionOffline')
    if (problem.code === SOURCE_UNPUBLISHED) return t('original.sourceUnpublished')
    if (problem.code === SOURCE_UNWRITABLE) return t('original.sourceUnwritable')
    return t('original.actionFailed')
  }
}
