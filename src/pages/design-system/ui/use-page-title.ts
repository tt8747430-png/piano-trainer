import { useTranslation } from 'react-i18next'
import { isFoundation, type DesignPageId } from '../model/pages'

export function usePageTitle(): (page: DesignPageId) => string {
  const { t } = useTranslation('design')
  return (page) => (isFoundation(page) ? t(`pages.${page}.title`) : page)
}
