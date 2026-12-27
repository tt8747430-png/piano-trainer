import { Spinner } from '@piano/ui/primitives/spinner'
import { Link, useNavigate, useRouter, useSearch } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { takeSignInReturn } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { buttonVariants } from '@piano/ui/primitives/button'
import { AccountScreen } from './AccountScreen'

export function AuthCallbackPage() {
  const search = useSearch({ from: '/full-screen/auth/callback' })
  const { t } = useTranslation('account')
  const { auth } = useAccount()
  const navigate = useNavigate()
  const { history } = useRouter()
  const [failed, setFailed] = useState(search.error !== undefined || search.code === undefined)
  const exchanged = useRef(false)
  useEffect(() => {
    const { code, next } = search
    if (code === undefined || search.error !== undefined || exchanged.current) return
    exchanged.current = true
    void auth.completeRedirect(code).then((result) => {
      if (!result.ok) return setFailed(true)
      if (next === 'reset') return void navigate({ to: '/account/new-password', replace: true })
      const back = takeSignInReturn()
      if (back) history.replace(back)
      else void navigate({ to: '/profile', replace: true })
    })
  }, [auth, history, navigate, search])
  return (
    <AccountScreen title={t('signIn.title')}>
      {failed ? (
        <>
          <p role="alert">{t('callback.failed')}</p>
          <Link to="/account/sign-in" replace className={buttonVariants({ size: 'lg' })}>
            {t('callback.again')}
          </Link>
        </>
      ) : (
        <p role="status" className="flex items-center gap-2 text-muted-foreground">
          <Spinner />
          {t('callback.working')}
        </p>
      )}
    </AccountScreen>
  )
}
