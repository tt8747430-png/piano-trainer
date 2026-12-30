import { hasFinePointer, hasTouch } from '@/shared/lib'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { findSettings } from './find-settings'

export function useFoundSettings(query: string) {
  const { t } = useTranslation(['settings', 'common', 'account'])
  const { account } = useAccount()
  return findSettings(
    query,
    { signedIn: Boolean(account), touch: hasTouch(), finePointer: hasFinePointer() },
    (text) => t(text),
  )
}
