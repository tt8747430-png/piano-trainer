import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useUp } from '@piano/ui/lib'
import { useOnline } from '@/shared/lib'
import { isEmail, useAccount } from '@/shared/lib/account'
import { Field, Button } from '@piano/ui'
import { useAuthSubmit } from '../model/use-auth-submit'
import { AccountScreen, OfflineLine, ProblemLine } from './AccountScreen'
import { LetterSent, SendAgain } from './LetterSent'
import { SocialButtons } from './SocialButtons'

export function SignInPage() {
  const { t } = useTranslation('account')
  const { auth } = useAccount()
  const online = useOnline()
  const back = useUp()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [checked, setChecked] = useState(false)
  const [confirming, setConfirming] = useState<string | null>(null)
  const { busy, problem, setProblem, submit } = useAuthSubmit({
    check: () => {
      setChecked(true)
      return isEmail(email) && password !== ''
    },
    send: () => auth.signIn(email.trim(), password),
    done: back,
  })
  if (confirming !== null)
    return (
      <AccountScreen title={t('letter.title')}>
        <LetterSent
          words={t('signUp.check', { email: confirming })}
          send={() => auth.resendConfirmation(confirming)}
          onOtherAddress={() => setConfirming(null)}
        />
      </AccountScreen>
    )
  return (
    <AccountScreen title={t('signIn.title')} lead={t('why')}>
      <OfflineLine online={online} />
      <SocialButtons online={online} onProblem={setProblem} />
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <Field
          label={t('email')}
          type="email"
          value={email}
          onChange={setEmail}
          error={checked && !isEmail(email) ? t('invalid.email') : undefined}
        />
        <Field
          label={t('password')}
          type="password"
          name="password"
          autoComplete="current-password"
          value={password}
          onChange={setPassword}
          error={checked && password === '' ? t('invalid.noPassword') : undefined}
        />
        <Button
          tone="link"
          className="-mt-2 self-end"
          render={<Link to="/account/forgot" replace />}
        >
          {t('signIn.forgot')}
        </Button>
        <ProblemLine problem={problem} />
        {problem === 'unconfirmed' ? (
          <SendAgain
            tone="outline"
            send={() => auth.resendConfirmation(email.trim())}
            onSent={() => {
              setProblem(null)
              setConfirming(email.trim())
            }}
          />
        ) : null}
        <Button type="submit" disabled={!online} waiting={busy} size="large">
          {t('signIn.submit')}
        </Button>
      </form>
      <p className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted-foreground">
        {t('signIn.noAccount')}
        <Button tone="link" render={<Link to="/account/create" replace />}>
          {t('signIn.create')}
        </Button>
      </p>
    </AccountScreen>
  )
}
