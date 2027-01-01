import { Spinner } from '@piano/ui/primitives/spinner'
import { Link, useNavigate, useRouter, useSearch } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { takeSignInReturn, useOnline } from '@/shared/lib'
import { authProblem, useAccount, type AuthProblem } from '@/shared/lib/account'
import { Button } from '@piano/ui'
import { AccountScreen, OfflineLine } from './AccountScreen'

export function AuthCallbackPage() {
  const search = useSearch({ from: '/full-screen/auth/callback' })
  const { t } = useTranslation('account')
  const { auth } = useAccount()
  const online = useOnline()
  const navigate = useNavigate()
  const { history } = useRouter()
  const resets = search.next === 'reset'
  const [problem, setProblem] = useState<AuthProblem | null>(
    search.error !== undefined || search.code === undefined ? 'refused' : null,
  )
  const exchanged = useRef(false)
  useEffect(() => {
    const { code, next } = search
    if (!online || code === undefined || search.error !== undefined || exchanged.current) return
    exchanged.current = true
    void auth.completeRedirect(code).then((result) => {
      if (!result.ok) return setProblem(authProblem(result))
      if (next === 'reset') return void navigate({ to: '/account/new-password', replace: true })
      const back = takeSignInReturn()
      if (back) history.replace(back)
      else void navigate({ to: '/profile', replace: true })
    })
  }, [auth, history, navigate, online, search])
  return (
    <AccountScreen title={resets ? t('newPassword.title') : t('signIn.title')}>
      {problem ? (
        <>
          <p role="alert">
            {problem === 'refused' ? t('callback.failed') : t(`problem.${problem}`)}
          </p>
          {resets ? (
            <Button size="large" render={<Link to="/account/forgot" replace />}>
              {t('newPassword.getLink')}
            </Button>
          ) : (
            <Button size="large" render={<Link to="/account/sign-in" replace />}>
              {t('callback.again')}
            </Button>
          )}
        </>
      ) : !online ? (
        <OfflineLine online={online} />
      ) : (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Spinner />
          {t('callback.working')}
        </p>
      )}
    </AccountScreen>
  )
}
