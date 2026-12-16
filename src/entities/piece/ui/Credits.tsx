import { useTranslation } from 'react-i18next'
import type { Credit } from '../model/types'
import { useCreditNames } from './use-credit-names'

export function Credits({
  credits,
  className = 'text-subhead/[normal] text-pretty text-muted-foreground',
}: {
  credits: readonly Credit[]
  className?: string
}) {
  const { t } = useTranslation('piece')
  const said = useCreditNames()
  return (
    <p className={className}>
      {credits
        .map((credit) =>
          credit.role === 'unknown'
            ? t('credit.unknown')
            : t('credit.line', { context: credit.role, names: said(credit.names) }),
        )
        .join(' · ')}
    </p>
  )
}
