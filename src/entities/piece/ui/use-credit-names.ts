import { useTranslation } from 'react-i18next'

const SAID = {
  Traditional: 'traditional',
  'New Britain (American folk tune)': 'newBritain',
} as const satisfies Record<string, string>

const isSaid = (names: string): names is keyof typeof SAID => Object.hasOwn(SAID, names)

export function useCreditNames(): (names: string) => string {
  const { t } = useTranslation('piece')
  return (names) => (isSaid(names) ? t(`credit.said.${SAID[names]}`) : names)
}
