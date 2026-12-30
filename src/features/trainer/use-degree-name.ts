import { useTranslation } from 'react-i18next'
import type { DegreeName } from './round-keys'

const NUMBERS = [1, 2, 3, 4, 5, 6, 7] as const

export function useDegreeName(): DegreeName {
  const { t } = useTranslation('quiz')
  return (degree) =>
    degree.replace(/[1-7]/, (digit) => {
      const number = NUMBERS.find((each) => String(each) === digit)
      return number === undefined ? digit : t(`degreeNumber.${number}`)
    })
}
