import { Link } from '@tanstack/react-router'
import { ChevronsUpDown, Globe, LogIn, LogOut, Maximize, Settings, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  type AppPlace,
  cn,
  isAtOrUnder,
  OPEN_PLAINLY,
  setFocusMode,
  useShownLocation,
} from '@/shared/lib'
import { useAccount, useLearnerProfile } from '@/shared/lib/account'
import { Avatar, ConfirmDialog } from '@/shared/ui'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/ui/primitives/dropdown-menu'
import { Tipped } from './Tipped'

const ITEM = 'min-h-10 pointer-coarse:min-h-11 gap-3 rounded-tile px-3 text-subhead'
const ICON = 'size-4 text-foreground'

const ACCOUNT_PLACES: readonly AppPlace[] = [
  '/profile',
  '/account',
  '/settings',
  '/admin',
  '/legal',
]

export function SidebarAccount({ collapsed }: { collapsed: boolean }) {
  const { t, i18n } = useTranslation(['common', 'settings'])
  const { account, auth } = useAccount()
  const { state } = useLearnerProfile()
  const [asking, setAsking] = useState(false)
  const pathname = useShownLocation().pathname
  const picture = state.kind === 'ready' ? state.profile.avatar : null
  const name = account ? account.name || account.email : t('nav.signIn')
  const current = ACCOUNT_PLACES.some((place) => isAtOrUnder(pathname, place))
  const language = i18n.resolvedLanguage === 'ru' ? 'ru' : 'en'
  const trigger = (
    <DropdownMenuTrigger
      aria-label={collapsed ? name : undefined}
      aria-current={current ? 'page' : undefined}
      className={cn(
        'flex min-h-13 min-w-0 items-center gap-3 rounded-thumb text-nav-current-foreground transition-colors duration-quick hover:duration-0 ease-out hover:bg-muted data-popup-open:bg-nav-current',
        current && 'bg-nav-current',
        collapsed ? 'size-11 justify-center' : 'w-full px-3',
      )}
    >
      {account ? (
        <Avatar name={name} picture={picture} size="icon" />
      ) : (
        <span
          aria-hidden
          className="grid size-8 shrink-0 place-items-center rounded-pill bg-muted text-muted-foreground"
        >
          <UserRound className="size-4.5" />
        </span>
      )}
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
    <div className="flex">
      <DropdownMenu>
        {collapsed ? <Tipped label={name}>{trigger}</Tipped> : trigger}
        <DropdownMenuContent side="top" align="start" className="w-54 gap-0.5">
          <div className="truncate px-3 py-2 text-footnote text-muted-foreground">
            {account ? account.email : t('nav.notSignedIn')}
          </div>
          {account ? (
            <DropdownMenuItem className={ITEM} render={<Link to="/profile" state={OPEN_PLAINLY} />}>
              <UserRound aria-hidden className={ICON} />
              {t('nav.profile')}
            </DropdownMenuItem>
          ) : null}
          <DropdownMenuItem className={ITEM} render={<Link to="/settings" state={OPEN_PLAINLY} />}>
            <Settings aria-hidden className={ICON} />
            {t('nav.settings')}
          </DropdownMenuItem>
          <DropdownMenuItem
            className={ITEM}
            render={<Link to="/settings/general" state={OPEN_PLAINLY} />}
          >
            <Globe aria-hidden className={ICON} />
            <span className="flex-1">{t('settings:language.label')}</span>
            <span className="text-muted-foreground">{t(`settings:language.${language}`)}</span>
          </DropdownMenuItem>
          <DropdownMenuItem
            className={ITEM}
            title={t('nav.focusTip')}
            onClick={() => setFocusMode(true)}
          >
            <Maximize aria-hidden className={ICON} />
            {t('nav.focus')}
          </DropdownMenuItem>
          <DropdownMenuSeparator className="mx-3 my-1" />
          {account ? (
            <DropdownMenuItem className={ITEM} onClick={() => setAsking(true)}>
              <LogOut aria-hidden className={ICON} />
              {t('settings:accountPage.signOut')}
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem
              className={ITEM}
              render={<Link to="/account/sign-in" state={OPEN_PLAINLY} />}
            >
              <LogIn aria-hidden className={ICON} />
              {t('nav.signIn')}
            </DropdownMenuItem>
          )}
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
    </div>
  )
}
