import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import { isLongEnough, useAccount } from '@/shared/lib/account'
import { Field, Button } from '@piano/ui'
import { useAuthSubmit } from '../model/use-auth-submit'
import { AccountScreen, OfflineLine, ProblemLine } from './AccountScreen'

export function NewPasswordPage() {
  const { t } = useTranslation('account')
  const { account, auth, ready } = useAccount()
  const online = useOnline()
  const [password, setPassword] = useState('')
  const [checked, setChecked] = useState(false)
  const [saved, setSaved] = useState(false)
  const { busy, problem, submit } = useAuthSubmit({
    check: () => {
      setChecked(true)
      return isLongEnough(password)
    },
    send: () => auth.updatePassword(password),
    done: () => setSaved(true),
  })
  if (!ready) return <AccountScreen title={t('newPassword.title')}>{null}</AccountScreen>
  if (!account)
    return (
      <AccountScreen title={t('newPassword.title')}>
        <p>{t('newPassword.needsLink')}</p>
        <Button size="large" render={<Link to="/account/forgot" replace />}>
          {t('newPassword.getLink')}
        </Button>
      </AccountScreen>
    )
  return (
    <AccountScreen title={t('newPassword.title')}>
      {saved ? (
        <p role="status" className="card p-4">
          {t('newPassword.saved')}
        </p>
      ) : (
        <>
          <OfflineLine online={online} />
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
            <Field
              label={t('password')}
              info={t('signUp.passwordInfo')}
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={setPassword}
              error={checked && !isLongEnough(password) ? t('invalid.password') : undefined}
            />
            <ProblemLine problem={problem} />
            <Button type="submit" disabled={!online} waiting={busy} size="large">
              {t('newPassword.submit')}
            </Button>
          </form>
        </>
      )}
    </AccountScreen>
  )
}
