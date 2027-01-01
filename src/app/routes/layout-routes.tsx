import type { Courses } from '@/entities/course'
import type { Lessons } from '@/entities/lesson'
import type { LibraryStore } from '@/entities/library'
import type { Patterns, PersonalPatternsStore } from '@/entities/pattern'
import type { PiecesStore, Songs } from '@/entities/piece'
import type { PracticeLibraryStore } from '@/entities/practice-library'
import type { Progressions } from '@/entities/progression-library'
import type { TakesStore } from '@/entities/take'
import type { ViewsStore } from '@/entities/views'
import { NotFoundPage, type NotFoundWay } from '@/pages/not-found'
import type { AuthGateway } from '@/shared/api/auth'
import type { ContentPort } from '@/shared/api/content'
import { createRootRouteWithContext, createRoute } from '@tanstack/react-router'
import { FullScreenLayout } from '../FullScreenLayout'
import { NotFoundScreen } from '../NotFoundScreen'
import { RootLayout } from '../RootLayout'
import { ShellLayout } from '../ShellLayout'

export function notFoundIn(way: NotFoundWay) {
  return function PlaceNotFound() {
    return <NotFoundPage way={way} />
  }
}

export interface RouterContext {
  readonly views: ViewsStore
  readonly patterns: Patterns
  readonly personalPatterns: PersonalPatternsStore
  readonly pieces: PiecesStore
  readonly songs: Songs
  readonly takes: TakesStore
  readonly library: LibraryStore
  readonly practiceLibrary: PracticeLibraryStore
  readonly progressions: Progressions
  readonly lessons: Lessons
  readonly courses: Courses
  readonly content: ContentPort
  readonly signedIn: AuthGateway['current']
  readonly openedPath: () => string | undefined
}

export const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundScreen,
})

export const shellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'shell',
  component: ShellLayout,
})

export const fullScreenRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'full-screen',
  component: FullScreenLayout,
  staticData: { fullScreen: true },
})
