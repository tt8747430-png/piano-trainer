import { NewPasswordField } from './NewPasswordField'
import { useUp } from '@piano/ui/lib'
import { Link, useRouter } from '@tanstack/react-router'
import { useState } from 'react'
import { Trans, useTranslation } from 'react-i18next'
import { createVisitState, keepSignInReturn, useOnline } from '@/shared/lib'
import { isEmail, isLongEnough, useAccount, useAuthSubmit } from '@/shared/lib/account'
import { Field, Button } from '@piano/ui'
import { AccountScreen, OfflineLine, ProblemLine } from './AccountScreen'
import { LetterSent } from './LetterSent'
import { SocialButtons } from './SocialButtons'

const LEGAL_LINK =
  "relative inline-link before:absolute before:-inset-x-1 before:-inset-y-3.25 before:content-['']"

const useTyped = createVisitState<string>()

export function SignUpPage() {
  const { t } = useTranslation('account')
  const { auth } = useAccount()
  const online = useOnline()
  const back = useUp()
  const { history } = useRouter()
  const [name, setName] = useTyped('name', '')
  const [email, setEmail] = useTyped('email', '')
  const [password, setPassword] = useState('')
  const [checked, setChecked] = useState(false)
  const [confirming, setConfirming] = useState<string | null>(null)
  const [correcting, setCorrecting] = useState(false)
  const { busy, problem, setProblem, submit } = useAuthSubmit({
    check: () => {
      setChecked(true)
      return name.trim() !== '' && isEmail(email) && isLongEnough(password)
    },
    send: () => {
      keepSignInReturn(history)
      return auth.signUp({ name: name.trim(), email: email.trim(), password })
    },
    done: ({ confirm }) => (confirm ? setConfirming(email.trim()) : back()),
  })
  if (confirming !== null)
    return (
      <AccountScreen title={t('letter.title')}>
        <LetterSent
          words={t('signUp.check', { email: confirming })}
          send={() => auth.resendConfirmation(confirming)}
          onOtherAddress={() => {
            setCorrecting(true)
            setConfirming(null)
          }}
        />
        <div className="flex flex-col items-center">
          <HaveAccount />
          <Button tone="link" render={<Link to="/account/forgot" replace />}>
            {t('signIn.forgot')}
          </Button>
        </div>
      </AccountScreen>
    )
  return (
    <AccountScreen title={t('signUp.title')} lead={t('why')}>
      <OfflineLine online={online} />
      <SocialButtons online={online} onProblem={setProblem} />
      <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
        <Field
          label={t('name')}
          autoComplete="name"
          value={name}
          onChange={setName}
          error={checked && name.trim() === '' ? t('invalid.name') : undefined}
        />
        <Field
          label={t('email')}
          type="email"
          autoFocus={correcting}
          value={email}
          onChange={setEmail}
          error={checked && !isEmail(email) ? t('invalid.email') : undefined}
        />
        <NewPasswordField value={password} onChange={setPassword} checked={checked} />
        <ProblemLine problem={problem} />
        <Button type="submit" disabled={!online} waiting={busy} size="large">
          {t('signUp.submit')}
        </Button>
        <p className="text-center text-sm text-balance text-muted-foreground">
          <Trans
            t={t}
            i18nKey="signUp.agreement"
            components={{
              terms: <Link to="/legal/terms" className={LEGAL_LINK} />,
              privacy: <Link to="/legal/privacy" className={LEGAL_LINK} />,
            }}
          />
        </p>
      </form>
      <HaveAccount />
    </AccountScreen>
  )
}

function HaveAccount() {
  const { t } = useTranslation('account')
  return (
    <p className="flex flex-wrap items-center justify-center gap-1 text-sm text-muted-foreground">
      {t('signUp.haveAccount')}
      <Button tone="link" render={<Link to="/account/sign-in" replace />}>
        {t('signUp.signIn')}
      </Button>
    </p>
  )
}
