import { Link } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { cn } from '@piano/ui/lib'
import { useOnline } from '@/shared/lib'
import { isEmail, useAccount } from '@/shared/lib/account'
import { Field, Button } from '@piano/ui'
import { useAuthSubmit } from '../model/use-auth-submit'
import { ACCOUNT_LINK, AccountScreen, OfflineLine, ProblemLine } from './AccountScreen'
import { LetterSent } from './LetterSent'

export function ForgotPasswordPage() {
  const { t } = useTranslation('account')
  const { auth } = useAccount()
  const online = useOnline()
  const [email, setEmail] = useState('')
  const [checked, setChecked] = useState(false)
  const [sent, setSent] = useState<string | null>(null)
  const [correcting, setCorrecting] = useState(false)
  const { busy, problem, submit } = useAuthSubmit({
    check: () => {
      setChecked(true)
      return isEmail(email)
    },
    send: () => auth.requestPasswordReset(email.trim()),
    done: () => setSent(email.trim()),
  })
  return (
    <AccountScreen title={sent === null ? t('forgot.title') : t('letter.title')}>
      {sent === null ? (
        <>
          <p className="text-muted-foreground">{t('forgot.says')}</p>
          <OfflineLine online={online} />
          <form noValidate onSubmit={(event) => void submit(event)} className="flex flex-col gap-4">
            <Field
              label={t('email')}
              type="email"
              autoFocus={correcting}
              value={email}
              onChange={setEmail}
              error={checked && !isEmail(email) ? t('invalid.email') : undefined}
            />
            <ProblemLine problem={problem} />
            <Button type="submit" disabled={!online} waiting={busy} size="large">
              {t('forgot.submit')}
            </Button>
          </form>
        </>
      ) : (
        <LetterSent
          words={t('forgot.sent', { email: sent })}
          send={() => auth.requestPasswordReset(sent)}
          onOtherAddress={() => {
            setCorrecting(true)
            setSent(null)
          }}
        />
      )}
      <Link to="/account/sign-in" replace className={cn(ACCOUNT_LINK, 'self-center')}>
        {t('forgot.back')}
      </Link>
    </AccountScreen>
  )
}
