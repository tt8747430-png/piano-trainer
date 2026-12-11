import { useCallback } from 'react'
import { useTranslation } from 'react-i18next'
import type { PracticePageId } from '../model/practice-pages'

interface PageWords {
  readonly title: string
  readonly about: string
}

export function usePageWords(): (page: PracticePageId) => PageWords {
  const { t } = useTranslation('practice')
  return useCallback((page) => ({ title: t(`pages.${page}`), about: t(`about.${page}`) }), [t])
}
