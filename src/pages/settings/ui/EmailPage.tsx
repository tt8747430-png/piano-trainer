import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { createVisitState, useOnline } from '@/shared/lib'
import { authProblem, isEmail, useAccount, type AuthProblem } from '@/shared/lib/account'
import { Group, Row, Field, Button, StatusMessage } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { ForAccount } from './Guest'

const useTyped = createVisitState<string>()

export function EmailPage() {
  const { t } = useTranslation('settings')
  return (
    <ForAccount title={t('accountPage.email')} form={{ fields: 1, row: true }}>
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
  const [problem, setProblem] = useState<AuthProblem | null>(null)
  const next = email.trim()
  const [checked, setChecked] = useState(false)
  const same = next === account?.email
  const wrong = same ? t('accountPage.emailPage.same') : t('account:invalid.email')
  const fits = isEmail(next) && !same
  const send = async () => {
    setChecked(true)
    if (!fits) return
    setProblem(null)
    setBusy(true)
    const result = await auth.updateEmail(next)
    setBusy(false)
    setSent(result.ok)
    setChecked(!result.ok)
    if (!result.ok) setProblem(authProblem(result))
  }
  return (
    <SettingsScreen title={t('accountPage.email')}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          void send()
        }}
      >
        <Group>
          <Row as="static" title={t('accountPage.emailPage.current')} value={account?.email} />
        </Group>
        <Field
          label={t('account:editProfile.newEmail')}
          type="email"
          value={email}
          readOnly={!online}
          error={checked && !fits ? wrong : undefined}
          note={online ? undefined : t('account:editProfile.offline')}
          onChange={(value) => {
            setEmail(value)
            setSent(false)
            setProblem(null)
          }}
        />
        {problem ? (
          <StatusMessage
            look="line"
            title={
              problem === 'emailTaken'
                ? t('accountPage.emailPage.taken')
                : t(`account:problem.${problem}`)
            }
          />
        ) : null}
        <Button type="submit" disabled={!online} waiting={busy} size="large">
          {t('accountPage.emailPage.send')}
        </Button>
        {sent ? (
          <p role="status" className="text-sm text-muted-foreground">
            {t('accountPage.emailPage.sent')}
          </p>
        ) : null}
      </form>
    </SettingsScreen>
  )
}
