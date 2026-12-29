import { unbroken } from '@piano/ui/lib'
import { Link } from '@tanstack/react-router'
import { useReducer, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import {
  authProblem,
  useAccount,
  useLearnerIdentity,
  useLearnerProfile,
  useLearnerView,
  useSignOut,
  useSync,
} from '@/shared/lib/account'
import { Avatar, confirm, Group, Row, say } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { DELETE_CLOSED, deleteAccountMachine } from '../model/delete-account-machine'
import { Guest } from './Guest'
import { SyncGroup } from './SyncGroup'

export function AccountSettingsPage() {
  const { t } = useTranslation(['settings', 'account', 'common'])
  const { account, ready } = useAccount()
  const [scheduled, setScheduled] = useState<string | null>(null)
  return (
    <SettingsScreen title={t('accountPage.title')}>
      {account ? (
        <>
          <AccountHead />
          <Group title={t('accountPage.profile')}>
            <Row
              as="link"
              title={t('accountPage.editProfile')}
              render={<Link to="/settings/account/profile" />}
            />
          </Group>
          <Group title={t('accountPage.security')}>
            <Row
              as="link"
              title={t('accountPage.email')}
              value={account.email}
              render={<Link to="/settings/account/email" />}
            />
            <Row
              as="link"
              title={t('accountPage.password')}
              render={<Link to="/settings/account/password" />}
            />
          </Group>
          <SyncGroup />
          <EditorialAccess />
          <SignOut />
          <DeleteAccount onScheduled={setScheduled} />
        </>
      ) : ready ? (
        <Guest scheduled={scheduled} />
      ) : (
        <Group loading={t('common:loading')} loadingRows={5} />
      )}
    </SettingsScreen>
  )
}

function AccountHead() {
  const { account } = useAccount()
  const { state } = useLearnerProfile()
  const profile = state.kind === 'ready' ? state.profile : null
  const learner = useLearnerIdentity()
  const name = learner?.name ?? ''
  return (
    <Row
      as="static"
      size="head"
      lead={<Avatar name={name} picture={profile?.avatar ?? null} size="huge" />}
      title={unbroken(name)}
      detail={account?.email}
    />
  )
}

function EditorialAccess() {
  const { t } = useTranslation('settings')
  const learner = useLearnerView()
  if (!learner.can || learner.role === null) return null
  return (
    <Group title={t('accountPage.editorial')}>
      <Row
        as="static"
        title={t('accountPage.role')}
        control={
          <span className="text-muted-foreground">{t(`accountPage.roles.${learner.role}`)}</span>
        }
      />
      <Row
        as="switch"
        title={t('learnerView.label')}
        info={t('learnerView.info')}
        checked={learner.on}
        onCheckedChange={learner.set}
      />
    </Group>
  )
}

function SignOut() {
  const { t } = useTranslation('settings')
  const askToSignOut = useSignOut()
  return (
    <Group>
      <Row title={t('accountPage.signOut')} onClick={() => void askToSignOut()} />
    </Group>
  )
}

function DeleteAccount({ onScheduled }: { onScheduled: (purgeAfter: string) => void }) {
  const { t } = useTranslation(['settings', 'account'])
  const { auth } = useAccount()
  const { forgetAccount } = useSync()
  const online = useOnline()
  const [state, send] = useReducer(deleteAccountMachine, DELETE_CLOSED)
  const remove = async () => {
    send({ type: 'confirm', online })
    if (!online) return say(t('account:problem.offline'))
    const result = await auth.requestDeletion()
    if (result.ok) {
      forgetAccount()
      send({ type: 'deleted', purgeAfter: result.value.purgeAfter })
      return onScheduled(result.value.purgeAfter)
    }
    send({ type: 'refused', reason: result.reason })
    say(t(`account:problem.${authProblem(result)}`))
  }
  const askToDelete = async () => {
    send({ type: 'open' })
    const yes = await confirm({
      title: t('accountPage.delete.title'),
      body: t('accountPage.delete.body'),
      action: t('accountPage.delete.confirm'),
      cancel: t('accountPage.delete.cancel'),
      typed: t('accountPage.delete.word'),
    })
    if (yes) await remove()
    else send({ type: 'cancel' })
  }
  return (
    <Group className="mt-4">
      <Row
        tone="destructive"
        title={t('accountPage.delete.button')}
        disabled={state.kind === 'deleting'}
        reason={online ? undefined : t('account:problem.offline')}
        onClick={() => void askToDelete()}
      />
    </Group>
  )
}
