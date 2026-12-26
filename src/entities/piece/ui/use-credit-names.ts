import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { saidHeader, type ScoreHeader } from '../model/score-header'

export function useCreditNames(): (names: string) => string {
  const { t } = useTranslation('piece')
  return useMemo(() => {
    const said = new Map(Object.entries(t('credit.said', { returnObjects: true })))
    return (names) => said.get(names) ?? names
  }, [t])
}

export function useSaidHeader(header: ScoreHeader | undefined): ScoreHeader | undefined {
  const said = useCreditNames()
  return useMemo(() => (header ? saidHeader(header, said) : undefined), [header, said])
}
