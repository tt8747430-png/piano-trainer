import { Link } from '@tanstack/react-router'
import { useReducer, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useOnline } from '@/shared/lib'
import { authProblem, useAccount, useLearnerProfile, useLearnerView } from '@/shared/lib/account'
import { Avatar, ConfirmDialog, Group, Row, say } from '@piano/ui'
import { SettingsScreen } from '@/widgets/settings-screen'
import { DELETE_CLOSED, deleteAccountMachine } from '../model/delete-account-machine'
import { Guest } from './Guest'
import { SyncGroup } from './SyncGroup'

export function AccountSettingsPage() {
  const { t } = useTranslation(['settings', 'account'])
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
      ) : null}
    </SettingsScreen>
  )
}

function AccountHead() {
  const { account } = useAccount()
  const { state } = useLearnerProfile()
  const profile = state.kind === 'ready' ? state.profile : null
  const name = profile?.name || account?.name || account?.email || ''
  return (
    <Row
      as="static"
      size="head"
      lead={<Avatar name={name} picture={profile?.avatar ?? null} size="account" />}
      title={name}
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
  const { auth } = useAccount()
  const [open, setOpen] = useState(false)
  return (
    <Group tone="destructive" className="mt-0">
      <Row tone="destructive" title={t('accountPage.signOut')} onClick={() => setOpen(true)} />
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title={t('accountPage.signOutTitle')}
        body={t('accountPage.signOutInfo')}
        action={t('accountPage.signOut')}
        cancel={t('accountPage.signOutCancel')}
        onConfirm={() => void auth.signOut()}
      />
    </Group>
  )
}

function DeleteAccount({ onScheduled }: { onScheduled: (purgeAfter: string) => void }) {
  const { t } = useTranslation(['settings', 'account'])
  const { auth } = useAccount()
  const online = useOnline()
  const [state, send] = useReducer(deleteAccountMachine, DELETE_CLOSED)
  const remove = async () => {
    send({ type: 'confirm', online })
    if (!online) return say(t('account:problem.offline'))
    const result = await auth.requestDeletion()
    if (result.ok) {
      send({ type: 'deleted', purgeAfter: result.value.purgeAfter })
      return onScheduled(result.value.purgeAfter)
    }
    send({ type: 'refused', reason: result.reason })
    say(t(`account:problem.${authProblem(result)}`))
  }
  return (
    <Group tone="destructive" className="mt-4">
      <Row
        tone="destructive"
        title={t('accountPage.delete.button')}
        disabled={state.kind === 'deleting'}
        reason={online ? undefined : t('account:problem.offline')}
        onClick={() => send({ type: 'open' })}
      />
      <ConfirmDialog
        open={state.kind === 'confirm'}
        onOpenChange={(open) => send(open ? { type: 'open' } : { type: 'cancel' })}
        title={t('accountPage.delete.title')}
        body={t('accountPage.delete.body')}
        action={t('accountPage.delete.confirm')}
        cancel={t('accountPage.delete.cancel')}
        typed={t('accountPage.delete.word')}
        onConfirm={() => void remove()}
      />
    </Group>
  )
}
