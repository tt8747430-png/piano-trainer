import { Link } from '@tanstack/react-router'
import { ChevronsUpDown, LogIn, LogOut, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { type AppPlace, cn, isAtOrUnder, OPEN_PLAINLY, useShownLocation } from '@/shared/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { Avatar, ButtonLink, ConfirmDialog } from '@/shared/ui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/ui/primitives/dropdown-menu'
import { Tipped } from './Tipped'

const ITEM = 'min-h-10 pointer-coarse:min-h-11 gap-3 rounded-tile px-3 text-subhead'
const ICON = 'size-4 text-foreground'

const ACCOUNT_PLACES: readonly AppPlace[] = ['/profile', '/account', '/admin', '/legal']

function SignIn({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation('common')
  const label = t('nav.signIn')
  const link = (
    <ButtonLink
      variant="outline"
      size={collapsed ? 'icon' : 'default'}
      aria-label={collapsed ? label : undefined}
      className={collapsed ? undefined : 'w-full'}
      render={<Link to="/account/sign-in" state={OPEN_PLAINLY} />}
    >
      {collapsed ? <LogIn aria-hidden /> : label}
    </ButtonLink>
  )
  return collapsed ? <Tipped label={label}>{link}</Tipped> : link
}

export function SidebarAccount({ collapsed }: { collapsed: boolean }) {
  const { t } = useTranslation(['common', 'settings'])
  const { account, auth } = useAccount()
  const { state } = useLearnerProfile()
  const [asking, setAsking] = useState(false)
  const pathname = useShownLocation().pathname
  if (!account) return <SignIn collapsed={collapsed} />
  const picture = state.kind === 'ready' ? state.profile.avatar : null
  const name = account.name || account.email
  const current = ACCOUNT_PLACES.some((place) => isAtOrUnder(pathname, place))
  const trigger = (
    <DropdownMenuTrigger
      aria-label={collapsed ? name : undefined}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'choice flex min-h-13 min-w-0 items-center gap-3 rounded-thumb text-nav-current-foreground focus-visible:-outline-offset-3 data-popup-open:bg-nav-current',
        collapsed ? 'size-11 justify-center' : 'w-full px-3',
      )}
    >
      <Avatar name={name} picture={picture} size="icon" />
      {collapsed ? null : (
        <>
          <span className="min-w-0 flex-1 truncate text-left text-subhead font-semibold">
            {name}
          </span>
          <ChevronsUpDown aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </>
      )}
    </DropdownMenuTrigger>
  )
  return (
    <>
      <DropdownMenu>
        {collapsed ? <Tipped label={name}>{trigger}</Tipped> : trigger}
        <DropdownMenuContent side="top" align="start" className="w-54 gap-0.5">
          <div className="truncate px-3 py-2 text-footnote text-muted-foreground">
            {account.email}
          </div>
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
