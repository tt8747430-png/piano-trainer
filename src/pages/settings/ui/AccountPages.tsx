import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectErrorReports, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setErrorReports } from '@/features/preferences'
import { useOnline } from '@/shared/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { FormField, Group, Problem, Row, say } from '@/shared/ui'
import { Button } from '@/shared/ui/primitives/button'
import { SettingsScreen } from '@/widgets/settings-screen'
import { ForAccount } from './Guest'

const PASSWORD_MIN = 8

export function ChangePasswordPage() {
  const { t } = useTranslation('account')
  return (
    <ForAccount title={t('changePassword.title')}>
      <PasswordForm />
    </ForAccount>
  )
}

function PasswordForm() {
  const { t } = useTranslation('account')
  const { account, auth } = useAccount()
  const online = useOnline()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [problem, setProblem] = useState<'wrong' | 'failed' | null>(null)
  const [busy, setBusy] = useState(false)
  const short = next !== '' && next.length < PASSWORD_MIN
  const mismatch = again !== '' && again !== next
  const ready =
    account !== null && online && !busy && current !== '' && !short && next !== '' && again === next
  const submit = async () => {
    if (!account) return
    setBusy(true)
    const checked = await auth.signIn(account.email, current)
    if (!checked.ok) {
      setBusy(false)
      return setProblem(checked.reason === 'refused' ? 'wrong' : 'failed')
    }
    const updated = await auth.updatePassword(next)
    setBusy(false)
    if (!updated.ok) return setProblem('failed')
    setProblem(null)
    setCurrent('')
    setNext('')
    setAgain('')
    say(t('changePassword.done'))
  }
  return (
    <SettingsScreen title={t('changePassword.title')}>
      <form
        noValidate
        className="flex flex-col gap-5"
        onSubmit={(event) => {
          event.preventDefault()
          if (ready) void submit()
        }}
      >
        <FormField
          label={t('changePassword.current')}
          type="password"
          autoComplete="current-password"
          value={current}
          error={problem === 'wrong' ? t('changePassword.wrong') : undefined}
          onChange={(event) => {
            setCurrent(event.target.value)
            setProblem(null)
          }}
        />
        <FormField
          label={t('changePassword.next')}
          type="password"
          autoComplete="new-password"
          value={next}
          error={short ? t('changePassword.short') : undefined}
          onChange={(event) => setNext(event.target.value)}
        />
        <FormField
          label={t('changePassword.confirm')}
          type="password"
          autoComplete="new-password"
          value={again}
          error={mismatch ? t('changePassword.mismatch') : undefined}
          onChange={(event) => setAgain(event.target.value)}
        />
        {problem === 'failed' ? <Problem>{t('changePassword.failed')}</Problem> : null}
        {online ? null : (
          <p role="status" className="text-sm text-muted-foreground">
            {t('editProfile.offline')}
          </p>
        )}
        <Button type="submit" size="lg" disabled={!ready}>
          {t('changePassword.submit')}
        </Button>
      </form>
    </SettingsScreen>
  )
}

export function ProfilePrivacyPage() {
  const { t } = useTranslation('account')
  const { account } = useAccount()
  const store = useSettingsStoreApi()
  const errorReports = useSettings(selectErrorReports)
  return (
    <SettingsScreen title={t('privacy.title')}>
      {account ? <ProfileShown /> : null}
      <Group>
        <Row
          as="switch"
          setting="errorReports"
          title={t('privacy.errorReports')}
          info={t('privacy.errorReportsSay')}
          checked={errorReports}
          onCheckedChange={(on) => setErrorReports(store, on)}
        />
      </Group>
    </SettingsScreen>
  )
}

function ProfileShown() {
  const { t } = useTranslation('account')
  const { state, save } = useLearnerProfile()
  const online = useOnline()
  const shown = state.kind === 'ready' && state.profile.public
  return (
    <Group>
      <Row
        as="switch"
        title={t('privacy.show')}
        info={t('privacy.says')}
        checked={shown}
        disabled={state.kind !== 'ready' || !online}
        reason={online ? undefined : t('editProfile.offline')}
        onCheckedChange={(on) =>
          void save({ public: on }).then((result) => {
            if (!result.ok) say(t('editProfile.failed'))
          })
        }
      />
    </Group>
  )
}
