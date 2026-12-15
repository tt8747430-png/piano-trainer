import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { RouteState } from './RouteState'

export function NotFound({ children }: { children: ReactNode }) {
  const { t } = useTranslation('common')
  return (
    <RouteState mark="missing" title={t('notFound.title')} line={t('notFound.line')}>
      {children}
    </RouteState>
  )
}
