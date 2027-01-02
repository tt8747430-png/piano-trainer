import { Spinner } from '@piano/ui/primitives/spinner'
import { Link, useNavigate, useRouter, useSearch } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { takeSignInReturn, useOnline } from '@/shared/lib'
import { authProblem, useAccount, type AuthProblem } from '@/shared/lib/account'
import { Button, say } from '@piano/ui'
import type { CallbackSearch } from '../model/callback-search'
import { AccountScreen, OfflineLine } from './AccountScreen'

type Opened = Exclude<CallbackSearch['next'], undefined> | 'signIn'
type Outcome = AuthProblem | 'firstOfTwo' | 'elsewhere'

function outcomeOf({ code, error, next }: CallbackSearch): Outcome | null {
  if (error !== undefined) return 'refused'
  if (code !== undefined) return null
  return next === 'email' ? 'firstOfTwo' : 'refused'
}

export function AuthCallbackPage() {
  const search = useSearch({ from: '/full-screen/auth/callback' })
  const { t } = useTranslation('account')
  const { account, auth } = useAccount()
  const online = useOnline()
  const navigate = useNavigate()
  const { history } = useRouter()
  const opened: Opened = search.next ?? 'signIn'
  const [outcome, setOutcome] = useState(() => outcomeOf(search))
  const exchanged = useRef(false)
  useEffect(() => {
    const { code, next } = search
    if (!online || code === undefined || search.error !== undefined || exchanged.current) return
    exchanged.current = true
    void auth.completeRedirect(code).then((result) => {
      if (!result.ok) {
        const problem = authProblem(result)
        return setOutcome(next === 'email' && problem === 'refused' ? 'elsewhere' : problem)
      }
      if (next === 'reset') return void navigate({ to: '/account/new-password', replace: true })
      if (next === 'email') {
        say(t('callback.emailChanged'))
        return void navigate({ to: '/settings/account/email', replace: true })
      }
      const back = takeSignInReturn()
      if (back) history.replace(back)
      else void navigate({ to: '/profile', replace: true })
    })
  }, [auth, history, navigate, online, search, t])
  const titles: Readonly<Record<Opened, string>> = {
    reset: t('newPassword.title'),
    email: t('editProfile.newEmail'),
    signIn: t('signIn.title'),
  }
  return (
    <AccountScreen title={titles[opened]}>
      {outcome ? (
        <Ended opened={opened} outcome={outcome} signedIn={account !== null} />
      ) : !online ? (
        <OfflineLine online={online} />
      ) : (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Spinner />
          {t(opened === 'email' ? 'callback.confirming' : 'callback.working')}
        </p>
      )}
    </AccountScreen>
  )
}

function Ended({
  opened,
  outcome,
  signedIn,
}: {
  opened: Opened
  outcome: Outcome
  signedIn: boolean
}) {
  const { t } = useTranslation('account')
  if (outcome === 'firstOfTwo') return <p role="status">{t('callback.emailFirstOfTwo')}</p>
  if (outcome === 'elsewhere')
    return (
      <>
        <p role="status">{t('callback.emailElsewhere')}</p>
        {signedIn ? null : (
          <Button size="large" render={<Link to="/account/sign-in" replace />}>
            {t('signIn.submit')}
          </Button>
        )}
      </>
    )
  return (
    <>
      <p role="alert">{outcome === 'refused' ? t('callback.failed') : t(`problem.${outcome}`)}</p>
      {opened === 'signIn' ? (
        <Button size="large" render={<Link to="/account/sign-in" replace />}>
          {t('callback.again')}
        </Button>
      ) : (
        <Button
          size="large"
          render={
            <Link to={opened === 'email' ? '/settings/account/email' : '/account/forgot'} replace />
          }
        >
          {t('newPassword.getLink')}
        </Button>
      )}
    </>
  )
}
