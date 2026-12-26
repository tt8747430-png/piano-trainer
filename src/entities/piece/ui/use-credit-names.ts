import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'

export function useCreditNames(): (names: string) => string {
  const { t } = useTranslation('piece')
  return useMemo(() => {
    const said = new Map(Object.entries(t('credit.said', { returnObjects: true })))
    return (names) => said.get(names) ?? names
  }, [t])
}
