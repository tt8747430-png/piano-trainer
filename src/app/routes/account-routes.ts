import { createRoute, lazyRouteComponent, notFound } from '@tanstack/react-router'
import { callbackSearch } from './account-search'
import { notFoundIn, shellRoute, fullScreenRoute } from './layout-routes'
import { settingsScreens } from './with-words'

const profileRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile',
  staticData: { pending: 'profile' },
  component: lazyRouteComponent(settingsScreens, 'ProfilePage'),
})
const streakRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/streak',
  staticData: { pending: 'column' },
  component: lazyRouteComponent(settingsScreens, 'StreakPage'),
})
const badgesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/badges',
  staticData: { pending: 'column' },
  component: lazyRouteComponent(settingsScreens, 'BadgesPage'),
})
const badgeRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/badges/$badgeId',
  staticData: { pending: 'column' },
  notFoundComponent: notFoundIn('profile'),
  beforeLoad: async ({ params: { badgeId } }) => {
    const { isBadgeId } = await settingsScreens()
    if (!isBadgeId(badgeId)) throw notFound()
  },
  component: lazyRouteComponent(settingsScreens, 'BadgePage'),
})
const achievementsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/achievements',
  staticData: { pending: 'column' },
  component: lazyRouteComponent(settingsScreens, 'AchievementsPage'),
})
const achievementRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/achievements/$achievementId',
  staticData: { pending: 'column' },
  notFoundComponent: notFoundIn('profile'),
  beforeLoad: async ({ params: { achievementId } }) => {
    const { isMilestoneId } = await settingsScreens()
    if (!isMilestoneId(achievementId)) throw notFound()
  },
  component: lazyRouteComponent(settingsScreens, 'AchievementPage'),
})
const historyRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/history',
  staticData: { pending: 'column' },
  component: lazyRouteComponent(settingsScreens, 'HistoryPage'),
})
const runRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/history/$runId',
  staticData: { pending: 'column' },
  component: lazyRouteComponent(settingsScreens, 'RunPage'),
})
const notificationsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/notifications',
  staticData: { pending: 'column' },
  component: lazyRouteComponent(settingsScreens, 'NotificationsPage'),
})
const signInRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/account/sign-in',
  staticData: { edgeToEdge: true },
  component: lazyRouteComponent(settingsScreens, 'SignInPage'),
})
const signUpRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/account/create',
  staticData: { edgeToEdge: true },
  component: lazyRouteComponent(settingsScreens, 'SignUpPage'),
})
const forgotPasswordRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/account/forgot',
  staticData: { edgeToEdge: true },
  component: lazyRouteComponent(settingsScreens, 'ForgotPasswordPage'),
})
const newPasswordRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/account/new-password',
  staticData: { edgeToEdge: true },
  component: lazyRouteComponent(settingsScreens, 'NewPasswordPage'),
})
const authCallbackRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/auth/callback',
  ...callbackSearch,
  staticData: { edgeToEdge: true },
  component: lazyRouteComponent(settingsScreens, 'AuthCallbackPage'),
})

export const accountRoutes = {
  shell: {
    profileRoute,
    streakRoute,
    badgesRoute,
    badgeRoute,
    achievementsRoute,
    achievementRoute,
    historyRoute,
    runRoute,
    notificationsRoute,
  },
  fullScreen: {
    signInRoute,
    signUpRoute,
    forgotPasswordRoute,
    newPasswordRoute,
    authCallbackRoute,
  },
}
