import { useNavigate, useRouter, useRouterState } from '@tanstack/react-router'
import { useEffect, useEffectEvent, useState, type ComponentType } from 'react'
import { useTranslation } from 'react-i18next'
import { useAccount } from '@/shared/lib/account'
import { type AppPath, isAt, isAtOrUnder } from '@/shared/lib'
import { say } from '@piano/ui'
import { LAPTOP, useMediaQuery } from '@piano/ui/lib'
import { opensInDialog, settingsPageAt } from '@/widgets/settings-screen'
import { adminScreens, settingsScreens } from '../routes/with-words'
import { backgroundBehind, overBackground, rememberBackground } from './background'

type Screens = Awaited<ReturnType<typeof settingsScreens>>
type AdminScreens = Awaited<ReturnType<typeof adminScreens>>

const PAGES: Readonly<Record<string, (loaded: Screens) => ComponentType>> = {
  '/settings/general': (loaded) => loaded.GeneralPage,
  '/settings/appearance': (loaded) => loaded.AppearancePage,
  '/settings/storage': (loaded) => loaded.StoragePage,
  '/settings/connect-piano': (loaded) => loaded.MidiSettingsPage,
  '/settings/connect-piano/bluetooth': (loaded) => loaded.BluetoothPage,
  '/settings/select-toolbar': (loaded) => loaded.SelectToolbarPage,
  '/settings/swipe-actions': (loaded) => loaded.SwipeActionsPage,
  '/settings/how-to-use': (loaded) => loaded.HowToUsePage,
  '/settings/feedback': (loaded) => loaded.FeedbackPage,
  '/settings/about': (loaded) => loaded.AboutPage,
  '/settings/account': (loaded) => loaded.AccountSettingsPage,
  '/settings/account/profile': (loaded) => loaded.EditProfilePage,
  '/settings/account/email': (loaded) => loaded.EmailPage,
  '/settings/account/password': (loaded) => loaded.ChangePasswordPage,
  '/settings/privacy': (loaded) => loaded.ProfilePrivacyPage,
} satisfies Partial<Record<AppPath, (loaded: Screens) => ComponentType>>

const isSigningIn = (path: string) => isAtOrUnder(path, '/account') || isAt(path, '/auth/callback')

interface Loaded {
  readonly screens?: Screens
  readonly admin?: AdminScreens
}

function pageOf(path: string, loaded: Loaded, admin: boolean): ComponentType | null | undefined {
  if (path in PAGES) return loaded.screens && PAGES[path]?.(loaded.screens)
  if (isAtOrUnder(path, '/admin')) {
    if (!admin) return null
    return (
      loaded.admin &&
      (isAt(path, '/admin') ? loaded.admin.AdminPage : loaded.admin.AdminSectionPage)
    )
  }
  return null
}

export function SettingsDialogHost() {
  const { t } = useTranslation('common')
  const location = useRouterState({ select: (state) => state.location })
  const navigate = useNavigate()
  const { history } = useRouter()
  const wide = useMediaQuery(LAPTOP)
  useEffect(() => {
    if (opensInDialog(location.pathname) || isSigningIn(location.pathname)) return
    const { settings, settingsOver, __TSR_index: index } = location.state
    rememberBackground({ href: location.href, index: settings ? settingsOver : index })
  }, [location])
  const held = location.state.settings ?? null
  const passing = settingsPageAt(location.pathname)
  const path =
    held !== null && opensInDialog(held)
      ? held
      : wide && opensInDialog(location.pathname)
        ? passing
        : null
  useEffect(() => {
    if (path !== null && !wide) void navigate({ href: path, replace: true })
  }, [path, wide, navigate])
  const { foundSetting } = location.state
  useEffect(() => {
    if (path !== null && wide && held === null) void navigate(overBackground(path, foundSetting))
  }, [path, wide, held, foundSetting, navigate])
  const [loaded, setLoaded] = useState<Loaded>({})
  const admin = useAccount().account?.role === 'admin'
  const wantsAdmin = admin && path !== null && isAtOrUnder(path, '/admin')
  const [attempt, setAttempt] = useState(0)
  const opening = path !== null
  const failed = useEffectEvent(() => {
    if (opening)
      say(t('status.failed'), {
        label: t('status.retry'),
        onClick: () => setAttempt((count) => count + 1),
      })
  })
  useEffect(() => {
    if (wide && !loaded.screens)
      settingsScreens().then((chunk) => setLoaded((was) => ({ ...was, screens: chunk })), failed)
  }, [wide, loaded.screens, opening, attempt])
  useEffect(() => {
    if (wantsAdmin && !loaded.admin)
      adminScreens().then((chunk) => setLoaded((was) => ({ ...was, admin: chunk })), failed)
  }, [wantsAdmin, loaded.admin, attempt])
  const [shown, setShown] = useState<{ path: string; Page: ComponentType } | null>(null)
  const Page = path === null || !wide ? null : pageOf(path, loaded, admin)
  if (Page === null && shown !== null) setShown(null)
  if (path !== null && Page && (shown?.path !== path || shown.Page !== Page))
    setShown({ path, Page })
  const Dialog = loaded.screens?.SettingsDialog
  if (Page === null || shown === null || !Dialog) return null
  const Pane = shown.Page
  return (
    <Dialog
      path={shown.path}
      onClose={() => {
        const { href, index } = backgroundBehind()
        const steps = index === undefined ? 0 : history.location.state.__TSR_index - index
        const show = () => void navigate({ href, replace: true })
        if (steps <= 0) return show()
        const returned = history.subscribe(() => {
          returned()
          if (history.location.href !== href) show()
        })
        history.go(-steps)
      }}
    >
      <Pane />
    </Dialog>
  )
}
