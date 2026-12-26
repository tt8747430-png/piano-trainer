import { Spinner } from '@/shared/ui'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { buttonVariants } from '@/shared/ui/primitives/button'
import { AccountScreen } from './AccountScreen'

export function AuthCallbackPage() {
  const search = useSearch({ from: '/full-screen/auth/callback' })
  const { t } = useTranslation('account')
  const { auth } = useAccount()
  const navigate = useNavigate()
  const [failed, setFailed] = useState(search.error !== undefined || search.code === undefined)
  const exchanged = useRef(false)
  useEffect(() => {
    const { code, next } = search
    if (code === undefined || search.error !== undefined || exchanged.current) return
    exchanged.current = true
    void auth.completeRedirect(code).then((result) => {
      if (!result.ok) setFailed(true)
      else
        void navigate({
          to: next === 'reset' ? '/account/new-password' : '/profile',
          replace: true,
        })
    })
  }, [auth, navigate, search])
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
