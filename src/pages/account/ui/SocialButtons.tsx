import { Button } from '@piano/ui'
import { useRouter } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { OAuthProvider } from '@/shared/api/auth'
import { keepSignInReturn } from '@/shared/lib'
import { authProblem, useAccount, type AuthProblem } from '@/shared/lib/account'

const GOOGLE = (
  <svg viewBox="0 0 24 24" aria-hidden className="size-5">
    <path
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      fill="#4285F4"
    />
    <path
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      fill="#34A853"
    />
    <path
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      fill="#FBBC05"
    />
    <path
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      fill="#EA4335"
    />
  </svg>
)

const PILL = 'h-12.5 gap-3 rounded-control border-border font-semibold large-text:text-[5.5vw]'

export function SocialButtons({
  online,
  onProblem,
}: {
  online: boolean
  onProblem: (problem: AuthProblem) => void
}) {
  const { t } = useTranslation('account')
  const { auth } = useAccount()
  const { history } = useRouter()
  const [leaving, setLeaving] = useState(false)
  useEffect(() => {
    const cameBack = ({ persisted }: PageTransitionEvent) => {
      if (persisted) setLeaving(false)
    }
    window.addEventListener('pageshow', cameBack)
    return () => window.removeEventListener('pageshow', cameBack)
  }, [])
  const signInWith = async (provider: OAuthProvider) => {
    setLeaving(true)
    keepSignInReturn(history)
    const result = await auth.signInWith(provider)
    if (!result.ok) {
      setLeaving(false)
      onProblem(authProblem(result))
    }
  }
  return (
    <div className="flex flex-col gap-4">
      <Button
        tone="outline"
        className={PILL}
        disabled={!online}
        waiting={leaving}
        onClick={() => void signInWith('google')}
        size="large"
      >
        {GOOGLE}
        {t('google')}
      </Button>
      <div
        className="flex items-center gap-3 text-sm leading-tight text-muted-foreground"
        aria-hidden
      >
        <span className="h-px flex-1 bg-border" />
        {t('or')}
        <span className="h-px flex-1 bg-border" />
      </div>
    </div>
  )
}
