import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { selectErrorReports, useSettings, useSettingsStoreApi } from '@/entities/settings'
import { setErrorReports } from '@/features/preferences'
import { useOnline } from '@/shared/lib'
import {
  isLongEnough,
  useAccount,
  useAuthSubmit,
  useLearnerProfile,
  useShownLearner,
} from '@/shared/lib/account'
import { Group, Row, say, Field, Button, StatusMessage } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { ForAccount } from './Guest'

export function ChangePasswordPage() {
  const { t } = useTranslation('account')
  return (
    <ForAccount title={t('changePassword.title')} form={{ fields: 3 }}>
      <PasswordForm />
    </ForAccount>
  )
}

function PasswordForm() {
  const { t } = useTranslation('account')
  const { account, auth } = useAccount()
  const online = useOnline()
  const email = account?.email ?? ''
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [again, setAgain] = useState('')
  const [checked, setChecked] = useState(false)
  const { busy, problem, setProblem, submit } = useAuthSubmit({
    check: () => {
      setChecked(true)
      return email !== '' && current !== '' && isLongEnough(next) && again === next
    },
    send: async () => {
      const known = await auth.signIn(email, current)
      return known.ok ? auth.updatePassword(next) : known
    },
    done: () => {
      setCurrent('')
      setNext('')
      setAgain('')
      setChecked(false)
      say(t('changePassword.done'))
    },
  })
  const wrong = problem === 'wrongCredentials'
  const refused = wrong ? t('changePassword.wrong') : undefined
  const currentWrong = checked && current === '' ? t('changePassword.noCurrent') : refused
  return (
    <SettingsScreen title={t('changePassword.title')}>
      <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
        <Field
          label={t('changePassword.current')}
          type="password"
          autoComplete="current-password"
          value={current}
          error={currentWrong}
          onChange={(value) => {
            setCurrent(value)
            setProblem(null)
          }}
        />
        <Field
          label={t('changePassword.next')}
          type="password"
          autoComplete="new-password"
          value={next}
          error={checked && !isLongEnough(next) ? t('invalid.password') : undefined}
          onChange={(value) => {
            setNext(value)
            setProblem(null)
          }}
        />
        <Field
          label={t('changePassword.confirm')}
          type="password"
          autoComplete="new-password"
          value={again}
          error={checked && again !== next ? t('changePassword.mismatch') : undefined}
          onChange={setAgain}
        />
        {problem && !wrong ? <StatusMessage look="line" title={t(`problem.${problem}`)} /> : null}
        {online ? null : (
          <p role="status" className="text-sm text-muted-foreground">
            {t('editProfile.offline')}
          </p>
        )}
        <Button type="submit" disabled={!online} waiting={busy} size="large">
          {t('changePassword.submit')}
        </Button>
      </form>
    </SettingsScreen>
  )
}

export function ProfilePrivacyPage() {
  const { t } = useTranslation('account')
  const guest = useShownLearner() === 'guest'
  const store = useSettingsStoreApi()
  const errorReports = useSettings(selectErrorReports)
  return (
    <SettingsScreen title={t('privacy.title')}>
      <Group>
        {guest ? null : <ProfileShown />}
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
    <Row
      as="switch"
      setting="profile.public"
      title={t('privacy.show')}
      info={t('privacy.says')}
      checked={shown}
      disabled={state.kind !== 'ready'}
      reason={online ? undefined : t('editProfile.offline')}
      onCheckedChange={(on) =>
        void save({ public: on }).then((result) => {
          if (!result.ok) say(t('editProfile.failed'))
        })
      }
    />
  )
}
