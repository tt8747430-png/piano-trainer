import { confirm } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useAccount } from './hooks'

export function useSignOut(): () => Promise<void> {
  const { t } = useTranslation('settings')
  const { auth } = useAccount()
  return async () => {
    const yes = await confirm({
      title: t('accountPage.signOutTitle'),
      body: t('accountPage.signOutInfo'),
      action: t('accountPage.signOut'),
      cancel: t('accountPage.signOutCancel'),
      destructive: false,
    })
    if (yes) void auth.signOut()
  }
}
