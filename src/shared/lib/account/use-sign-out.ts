import { confirm } from '@piano/ui'
import { useTranslation } from 'react-i18next'
import { useAccount } from './hooks'

export function useSignOut(): () => Promise<void> {
  const { t } = useTranslation('settings')
  const { auth } = useAccount()
  return async () => {
    await confirm({
      title: t('accountPage.signOutTitle'),
      body: t('accountPage.signOutInfo'),
      action: t('accountPage.signOut'),
      destructive: false,
      act: async () => ((await auth.signOut()).ok ? null : t('accountPage.signOutFailed')),
    })
  }
}
