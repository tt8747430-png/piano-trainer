import { createRoute, lazyRouteComponent } from '@tanstack/react-router'
import { opensAsDialog } from '../settings-dialog/background'
import { shellRoute } from './layout-routes'
import { settingsScreens } from './with-words'

const settingsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'SettingsPage'),
})
const generalRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/general',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'GeneralPage'),
})
const appearanceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/appearance',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'AppearancePage'),
})
const selectToolbarRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/select-toolbar',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'SelectToolbarPage'),
})
const swipeActionsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/swipe-actions',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'SwipeActionsPage'),
})
const storageRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/storage',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'StoragePage'),
})
const privacyRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/legal/privacy',
  staticData: { pending: 'text' },
  component: lazyRouteComponent(settingsScreens, 'PrivacyPage'),
})
const termsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/legal/terms',
  staticData: { pending: 'text' },
  component: lazyRouteComponent(settingsScreens, 'TermsPage'),
})
const accountSettingsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/account',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'AccountSettingsPage'),
})
const editProfileRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/account/profile',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'EditProfilePage'),
})
const emailRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/account/email',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'EmailPage'),
})
const changePasswordRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/account/password',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'ChangePasswordPage'),
})
const profilePrivacyRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/privacy',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'ProfilePrivacyPage'),
})
const howToUseRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/how-to-use',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'HowToUsePage'),
})
const feedbackRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/feedback',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'FeedbackPage'),
})
const aboutRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/about',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'AboutPage'),
})
const midiSettingsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/connect-piano',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'MidiSettingsPage'),
})
const bluetoothRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings/connect-piano/bluetooth',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'BluetoothPage'),
})

export const settingsRoutes = {
  shell: {
    settingsRoute,
    generalRoute,
    appearanceRoute,
    selectToolbarRoute,
    swipeActionsRoute,
    storageRoute,
    privacyRoute,
    termsRoute,
    accountSettingsRoute,
    editProfileRoute,
    emailRoute,
    changePasswordRoute,
    profilePrivacyRoute,
    howToUseRoute,
    feedbackRoute,
    aboutRoute,
    midiSettingsRoute,
    bluetoothRoute,
  },
}
