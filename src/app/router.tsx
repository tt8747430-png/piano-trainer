import { rememberView } from '@/features/preferences'
import { NAMESPACES, preloadWords } from '@/shared/i18n'
import { createRouter, type AnyRoute, type RouterHistory } from '@tanstack/react-router'
import { RouteError } from './RouteError'
import { RoutePending, type PendingShape } from './RoutePending'
import { FULL_SCREEN_SCROLLER } from './full-screen-scroll'
import { accountRoutes } from './routes/account-routes'
import { adminRoutes } from './routes/admin-routes'
import { type RouterContext, rootRoute, shellRoute, fullScreenRoute } from './routes/layout-routes'
import { learnRoutes } from './routes/learn-routes'
import { playerRoutes } from './routes/player-routes'
import { practiceRoutes } from './routes/practice-routes'
import { songsScreens, startEngraver } from './routes/screens'
import { settingsRoutes } from './routes/settings-routes'
import { songsRoutes } from './routes/songs-routes'

const routeTree = rootRoute.addChildren({
  shell: shellRoute.addChildren({
    ...learnRoutes.shell,
    ...adminRoutes.shell,
    ...accountRoutes.shell,
    ...settingsRoutes.shell,
    ...songsRoutes.shell,
    ...practiceRoutes.shell,
    ...playerRoutes.shell,
  }),
  fullScreen: fullScreenRoute.addChildren({
    ...adminRoutes.fullScreen,
    ...accountRoutes.fullScreen,
    ...practiceRoutes.fullScreen,
    ...playerRoutes.fullScreen,
  }),
})

export function createAppRouter({
  history,
  ...context
}: Omit<RouterContext, 'openedPath'> & { history?: RouterHistory }) {
  let opened: string | undefined
  const router = createRouter({
    routeTree,
    history,
    context: { ...context, openedPath: () => opened },
    defaultPreload: 'intent',
    defaultErrorComponent: RouteError,
    defaultPendingComponent: RoutePending,
    defaultPendingMs: 300,
    defaultPendingMinMs: 0,
    scrollRestoration: true,
    scrollToTopSelectors: [FULL_SCREEN_SCROLLER],
  })
  router.subscribe('onBeforeLoad', ({ toLocation }) => {
    if (router.matchRoutes(toLocation).at(-1)?.staticData.engraves) startEngraver()
  })
  router.subscribe('onResolved', ({ toLocation }) => {
    opened = toLocation.pathname
    const match = router.state.matches.at(-1)
    if (!match?.staticData.remembered || match.status !== 'success') return
    const route: AnyRoute = router.routesById[match.routeId]
    const validate: unknown = route.options.validateSearch
    const read: Record<string, unknown> =
      typeof validate === 'function' ? validate(toLocation.search) : {}
    const only = match.staticData.remembered
    const own = Object.entries(toLocation.search).filter(
      ([param, value]) =>
        param in read &&
        (only === true || only.includes(param)) &&
        JSON.stringify(read[param]) === JSON.stringify(value),
    )
    rememberView(context.views, toLocation.pathname, Object.fromEntries(own))
  })
  const isScoreInFront = () => router.state.matches.at(-1)?.staticData.engraves === true
  const readyLibrary = () => {
    if (isScoreInFront()) return
    void songsScreens()
      .then(({ readyCovers }) => readyCovers(() => !isScoreInFront()))
      .catch(() => undefined)
  }
  const warm = router.subscribe('onResolved', () => {
    warm()
    setTimeout(() => {
      for (const path of FIRST_TAPS) {
        const route = router.routesByPath[path]
        router.loadRouteChunk(route)?.catch(() => undefined)
      }
      readyLibrary()
      router.subscribe('onResolved', readyLibrary)
      void preloadWords(READER_WORDS).catch(() => undefined)
    }, WARM_AFTER_MS)
  })
  return router
}

export function fetchPageAt(router: AppRouter) {
  const matches: typeof router.state.matches = router.matchRoutes(router.latestLocation)
  if (matches.at(-1)?.staticData.engraves) startEngraver()
  for (const { routeId } of matches) {
    const route: AnyRoute = router.routesById[routeId]
    router.loadRouteChunk(route)?.catch(() => undefined)
  }
}

const WARM_AFTER_MS = 1500
const READER_WORDS = NAMESPACES.filter((words) => words !== 'admin' && words !== 'design')
const FIRST_TAPS = [
  '/',
  '/songs',
  '/practice',
  '/profile',
  '/play/$pieceId',
  '/edit/$pieceId',
] as const

export type AppRouter = ReturnType<typeof createAppRouter>

declare module '@tanstack/react-router' {
  interface Register {
    router: AppRouter
  }
  interface StaticDataRouteOption {
    pending?: PendingShape
    engraves?: true
    fullScreen?: true
    edgeToEdge?: true
    remembered?: true | readonly string[]
  }
}
