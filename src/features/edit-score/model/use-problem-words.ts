import { useTranslation } from 'react-i18next'
import {
  DRAFT_CHANGED,
  LISTED_UNPUBLISHED,
  SOURCE_UNPUBLISHED,
  SOURCE_UNWRITABLE,
} from '@/shared/api/content-editing'
import type { NetFailed } from '@/shared/api/network'
import type { Unreadable } from './use-content-draft'

export function useProblemWords(unreadable?: string): (problem: NetFailed | Unreadable) => string {
  const { t } = useTranslation(['editor', 'common'])
  return (problem) => {
    if (problem.reason === 'unreadable') return unreadable ?? t('common:actFailed')
    if (problem.reason === 'offline') return t('common:actOffline')
    if (problem.code === DRAFT_CHANGED) return t('original.changedElsewhere')
    if (problem.code === LISTED_UNPUBLISHED) return t('original.listedUnpublished')
    if (problem.code === SOURCE_UNPUBLISHED) return t('original.sourceUnpublished')
    if (problem.code === SOURCE_UNWRITABLE) return t('original.sourceUnwritable')
    return t('common:actFailed')
  }
}
