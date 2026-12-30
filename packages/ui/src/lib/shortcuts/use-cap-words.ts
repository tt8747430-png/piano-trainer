import { useTranslation } from 'react-i18next'

export function useCapWords(): (cap: string) => string {
  const { t } = useTranslation('common')
  return (cap) => (cap === 'Space' ? t('shortcuts.space') : cap)
}
