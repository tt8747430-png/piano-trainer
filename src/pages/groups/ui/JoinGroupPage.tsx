import { UserRound, Users } from 'lucide-react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { INVITE_CLOSED_CODE, type GroupInvite } from '@/shared/api/groups'
import type { NetFailure } from '@/shared/api/network'
import { useBackOnline, useStillOpen } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { useGroups } from '@/shared/lib/groups'
import { ScreenHeader, StatusMessage, Button } from '@piano/ui'
import { GroupsFailed, ToYourGroups } from './GroupsState'

type Read =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly invite: GroupInvite }
  | { readonly kind: 'gone' }
  | { readonly kind: 'failed'; readonly reason: NetFailure }

export function JoinGroupPage() {
  const { t } = useTranslation('songs')
  const { code } = useSearch({ from: '/shell/songs/groups/join' })
  const { account, ready } = useAccount()
  const port = useGroups()
  const navigate = useNavigate()
  const stillOpen = useStillOpen()
  const [read, setRead] = useState<Read>({ kind: 'loading' })
  const [joining, setJoining] = useState(false)
  const [round, setRound] = useState(0)
  useEffect(() => {
    if (!account || code === '') return
    let current = true
    void port.invite(code).then((answer) => {
      if (!current) return
      if (!answer.ok) setRead({ kind: 'failed', reason: answer.reason })
      else setRead(answer.value ? { kind: 'ready', invite: answer.value } : { kind: 'gone' })
    })
    return () => {
      current = false
    }
  }, [port, code, account, round])
  const retry = () => {
    setRead({ kind: 'loading' })
    setRound((was) => was + 1)
  }
  useBackOnline(read.kind === 'failed' && read.reason === 'offline', retry)
  const join = async () => {
    setJoining(true)
    const joined = await port.join(code)
    if (!stillOpen()) return
    setJoining(false)
    if (joined.ok)
      void navigate({
        to: '/songs/groups/$groupId',
        params: { groupId: joined.value },
        replace: true,
      })
    else
      setRead(
        joined.code === INVITE_CLOSED_CODE
          ? { kind: 'gone' }
          : { kind: 'failed', reason: joined.reason },
      )
  }
  const shown: Read | { readonly kind: 'guest' } =
    code === ''
      ? { kind: 'gone' }
      : !ready
        ? { kind: 'loading' }
        : account
          ? read
          : { kind: 'guest' }
  return (
    <div className="flex w-full flex-col gap-2 pb-8 lg:gap-6">
      <ScreenHeader title={t('groups.title')} back />
      {shown.kind === 'guest' ? (
        <StatusMessage
          icon={UserRound}
          title={t('groups.joinGuestTitle')}
          description={t('groups.joinGuestLine')}
          action={
            <Button render={<Link to="/account/sign-in" />} size="large">
              {t('groups.signIn')}
            </Button>
          }
        />
      ) : shown.kind === 'loading' ? (
        <StatusMessage kind="loading" title={t('groups.loading')} />
      ) : shown.kind === 'gone' ? (
        <StatusMessage
          kind="missing"
          title={t('groups.joinGone')}
          description={t('groups.joinGoneLine')}
          action={<ToYourGroups />}
        />
      ) : shown.kind === 'failed' ? (
        <GroupsFailed reason={shown.reason} onRetry={retry} />
      ) : (
        <StatusMessage
          icon={Users}
          title={t('groups.joinTitle', { name: shown.invite.name })}
          description={t('groups.members', { count: shown.invite.members })}
          action={
            <Button waiting={joining} onClick={() => void join()} size="large">
              {t('groups.join')}
            </Button>
          }
        />
      )}
    </div>
  )
}
