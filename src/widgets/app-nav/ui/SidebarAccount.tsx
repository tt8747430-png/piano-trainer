import { Link, useLocation } from '@tanstack/react-router'
import { ChevronsUpDown, LogIn, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type AppPlace, isAtOrUnder, OPEN_PLAINLY } from '@/shared/lib'
import { cn } from '@piano/ui/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { Avatar, Button, ConfirmDialog, Skeleton } from '@piano/ui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@piano/ui/primitives/dropdown-menu'
import { Tipped } from './Tipped'

const ITEM = 'min-h-10 pointer-coarse:min-h-11 text-sm'
const ICON = 'size-4 text-foreground'

const ACCOUNT_PLACES: readonly AppPlace[] = ['/profile', '/account', '/admin', '/legal']

function SignIn({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation('common')
  const label = t('nav.signIn')
  const link = <Link to="/account/sign-in" state={OPEN_PLAINLY} />
  return collapsed ? (
    <Button icon={LogIn} label={label} render={link} />
  ) : (
    <Button tone="outline" className="w-full" render={link}>
      {label}
    </Button>
  )
}

function AccountPending({ collapsed }: { collapsed: boolean }) {
  return (
    <span
      className={cn(
        'flex min-h-13 items-center gap-3',
        collapsed ? 'size-11 justify-center' : 'px-3',
      )}
    >
      <Skeleton className="size-5 shrink-0 rounded-full" />
      {collapsed ? null : <Skeleton className="h-3.5 w-28 rounded-full" />}
    </span>
  )
}

export function SidebarAccount({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation(['common', 'settings'])
  const { account, auth, ready } = useAccount()
  const { state } = useLearnerProfile()
  const [asking, setAsking] = useState(false)
  const pathname = useLocation().pathname
  if (!ready) return <AccountPending collapsed={collapsed} />
  if (!account) return <SignIn collapsed={collapsed} />
  const picture = state.kind === 'ready' ? state.profile.avatar : null
  const name = account.name || account.email
  const current = ACCOUNT_PLACES.some((place) => isAtOrUnder(pathname, place))
  const trigger = (
    <DropdownMenuTrigger
      aria-label={collapsed ? name : undefined}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'choice flex min-h-13 min-w-0 items-center gap-3 rounded-inner text-chosen-foreground focus-visible:-outline-offset-3 data-popup-open:bg-chosen',
        collapsed ? 'size-11 justify-center' : 'w-full px-3',
      )}
    >
      <Avatar name={name} picture={picture} size="icon" />
      {collapsed ? null : (
        <>
          <span className="min-w-0 flex-1 truncate text-left text-sm font-semibold">{name}</span>
          <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </>
      )}
    </DropdownMenuTrigger>
  )
  return (
    <>
      <DropdownMenu>
        {collapsed ? <Tipped label={name}>{trigger}</Tipped> : trigger}
        <DropdownMenuContent side="top" align="start" className="w-54">
          <div className="truncate px-3 py-2.5 text-sm text-muted-foreground">{account.email}</div>
          <DropdownMenuItem className={ITEM} render={<Link to="/profile" state={OPEN_PLAINLY} />}>
            <UserRound aria-hidden className={ICON} />
            {t('nav.profile')}
          </DropdownMenuItem>
          <DropdownMenuItem className={ITEM} onClick={() => setAsking(true)}>
            <LogOut aria-hidden className={ICON} />
            {t('settings:accountPage.signOut')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
      <ConfirmDialog
        open={asking}
        onOpenChange={setAsking}
        title={t('settings:accountPage.signOutTitle')}
        body={t('settings:accountPage.signOutInfo')}
        action={t('settings:accountPage.signOut')}
        cancel={t('settings:accountPage.signOutCancel')}
        onConfirm={() => void auth.signOut()}
      />
    </>
  )
}
