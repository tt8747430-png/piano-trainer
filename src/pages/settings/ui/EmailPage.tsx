import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createVisitState, useOnline } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { FormField, Group, Row, say } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { SettingsScreen } from '@/widgets/settings-screen'
import { ForAccount } from './Guest'

const useTyped = createVisitState<string>()

export function EmailPage() {
  const { t } = useTranslation('settings')
  return (
    <ForAccount title={t('accountPage.email')}>
      <EmailForm />
    </ForAccount>
  )
}

function EmailForm() {
  const { t } = useTranslation(['settings', 'account'])
  const { account, auth } = useAccount()
  const online = useOnline()
  const [email, setEmail] = useTyped(account?.id ?? '', '')
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)
  const next = email.trim()
  const ready = account !== null && online && !busy && next.includes('@') && next !== account.email
  const send = async () => {
    setBusy(true)
    const result = await auth.updateEmail(next)
    setBusy(false)
    setSent(result.ok)
    if (!result.ok) say(t('account:editProfile.failed'))
  }
  return (
    <SettingsScreen title={t('accountPage.email')}>
      <form
        noValidate
        className="flex flex-col gap-4"
        onSubmit={(event) => {
          event.preventDefault()
          if (ready) void send()
        }}
      >
        <Group>
          <Row
            as="static"
            title={t('accountPage.emailPage.current')}
            control={
              <span className="min-w-0 truncate text-end text-muted-foreground">
                {account?.email}
              </span>
            }
          />
        </Group>
        <FormField
          label={t('account:editProfile.newEmail')}
          type="email"
          autoComplete="email"
          value={email}
          readOnly={!online}
          onChange={(event) => {
            setEmail(event.target.value)
            setSent(false)
          }}
        />
        {online ? null : (
          <p role="status" className="px-4 text-sm text-muted-foreground">
            {t('account:editProfile.offline')}
          </p>
        )}
        <Button type="submit" size="lg" className="mt-2" disabled={!ready}>
          {t('accountPage.emailPage.send')}
        </Button>
        {sent ? (
          <p role="status" className="px-4 text-sm text-muted-foreground">
            {t('accountPage.emailPage.sent')}
          </p>
        ) : null}
      </form>
    </SettingsScreen>
  )
}
