import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { findSettings } from './find-settings'

export function useFoundSettings(query: string) {
  const { t } = useTranslation(['settings', 'common', 'account'])
  const { account } = useAccount()
  return findSettings(query, Boolean(account), (text) => t(text))
}
