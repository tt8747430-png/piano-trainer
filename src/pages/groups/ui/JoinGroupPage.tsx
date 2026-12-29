import { UserRound, Users } from 'lucide-react'
import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { GroupInvite } from '@/shared/api/groups'
import { useBackOnline } from '@/shared/lib'
import { useAccount } from '@/shared/lib/account'
import { useGroups } from '@/shared/lib/groups'
import { ScreenHeader, StatusMessage, Button } from '@piano/ui'
import { Spinner } from '@piano/ui/primitives/spinner'

type Read =
  | { readonly kind: 'loading' }
  | { readonly kind: 'ready'; readonly invite: GroupInvite }
  | { readonly kind: 'gone' }
  | { readonly kind: 'failed'; readonly offline: boolean }

export function JoinGroupPage() {
  const { t } = useTranslation('songs')
  const { code } = useSearch({ from: '/shell/songs/groups/join' })
  const { account, ready } = useAccount()
  const port = useGroups()
  const navigate = useNavigate()
  const [read, setRead] = useState<Read>({ kind: 'loading' })
  const [joining, setJoining] = useState(false)
  const [round, setRound] = useState(0)
  useEffect(() => {
    if (!account || code === '') return
    let current = true
    void port.invite(code).then((answer) => {
      if (!current) return
      if (!answer.ok) setRead({ kind: 'failed', offline: answer.reason === 'offline' })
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
  useBackOnline(read.kind === 'failed' && read.offline, retry)
  const join = async () => {
    setJoining(true)
    const joined = await port.join(code)
    setJoining(false)
    if (joined.ok)
      void navigate({
        to: '/songs/groups/$groupId',
        params: { groupId: joined.value },
        replace: true,
      })
    else setRead({ kind: 'failed', offline: joined.reason === 'offline' })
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
        <p
          role="status"
          className="flex items-center justify-center gap-2 px-5 py-14 text-muted-foreground"
        >
          <Spinner />
          {t('groups.loading')}
        </p>
      ) : shown.kind === 'gone' ? (
        <StatusMessage
          kind="missing"
          title={t('groups.joinGone')}
          description={t('groups.joinGoneLine')}
          action={
            <Button render={<Link to="/songs/groups" />} size="large">
              {t('groups.yourGroups')}
            </Button>
          }
        />
      ) : shown.kind === 'failed' ? (
        <StatusMessage
          kind={shown.offline ? 'offline' : 'failed'}
          title={t(shown.offline ? 'groups.offlineTitle' : 'groups.failedTitle')}
          description={t(shown.offline ? 'groups.offlineLine' : 'groups.failedLine')}
          onRetry={retry}
        />
      ) : (
        <StatusMessage
          icon={Users}
          title={t('groups.joinTitle', { name: shown.invite.name })}
          description={t('groups.members', { count: shown.invite.members })}
          action={
            <Button disabled={joining} onClick={() => void join()} size="large">
              {t('groups.join')}
            </Button>
          }
        />
      )}
    </div>
  )
}
