import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocale } from '@/shared/i18n'
import { dateSaid } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { Avatar, Group, Row } from '@/shared/ui'
import { SettingsScreen } from '@/widgets/settings-screen'

export function Guest({ scheduled = null }: { scheduled?: string | null }) {
  const { t } = useTranslation('settings')
  const locale = useLocale()
  return (
    <>
      <div className="flex flex-col items-center gap-2 px-4 pt-6 pb-2 text-center">
        <Avatar name={null} size="account" />
        <p className="text-lg font-bold">{t('accountPage.signedOut')}</p>
        <p role="status" className="max-w-75 text-subhead text-pretty text-muted-foreground">
          {scheduled === null
            ? t('accountPage.signedOutWhy')
            : t('accountPage.delete.scheduled', {
                date: dateSaid(scheduled, locale),
              })}
        </p>
      </div>
      <Group>
        <Row as="link" title={t('accountPage.signIn')} render={<Link to="/account/sign-in" />} />
        <Row as="link" title={t('accountPage.create')} render={<Link to="/account/create" />} />
      </Group>
    </>
  )
}

export function ForAccount({ title, children }: { title: string; children: ReactNode }) {
  const { account, ready } = useAccount()
  if (account) return children
  return <SettingsScreen title={title}>{ready ? <Guest /> : null}</SettingsScreen>
}
