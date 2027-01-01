import { useLocale } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { UserRound } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { dateSaid } from '@/shared/lib'
import { useAccount, useShownLearner } from '@/shared/lib/account'
import { Button, StatusMessage } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { LoadingFields, type FormShape } from './LoadingFields'

export function Guest({ scheduled = null }: { scheduled?: string | null }) {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  return (
    <StatusMessage
      icon={UserRound}
      title={t('accountPage.signedOut')}
      description={
        scheduled === null
          ? t('accountPage.signedOutWhy')
          : t('accountPage.delete.scheduled', { date: dateSaid(scheduled, locale) })
      }
      action={
        <>
          <Button size="large" render={<Link to="/account/sign-in" />}>
            {t('accountPage.signIn')}
          </Button>
          <Button tone="outline" size="large" render={<Link to="/account/create" />}>
            {t('accountPage.create')}
          </Button>
        </>
      }
    />
  )
}

export function ForAccount({
  title,
  form,
  children,
}: {
  title: string
  form: FormShape
  children: ReactNode
}) {
  const { account, unreadable } = useAccount()
  const guest = useShownLearner() === 'guest'
  if (account) return children
  return (
    <SettingsScreen title={title}>
      {guest ? (
        <Guest />
      ) : unreadable ? (
        <StatusMessage kind="offline" />
      ) : (
        <LoadingFields {...form} />
      )}
    </SettingsScreen>
  )
}
