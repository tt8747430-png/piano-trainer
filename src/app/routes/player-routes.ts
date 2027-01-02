import { TakeNotFound } from '@/pages/not-found'
import { anotherPiece } from '@/pages/player'
import { scaleHasChords } from '@piano/music'
import {
  createRoute,
  defaultStringifySearch,
  lazyRouteComponent,
  notFound,
  redirect,
  rootRouteId,
} from '@tanstack/react-router'
import { ensureContent } from './content'
import { notFoundIn, shellRoute, fullScreenRoute } from './layout-routes'
import {
  CHROMATIC_KEPT,
  chromaticSearch,
  editSearch,
  exampleSearch,
  EXERCISE_KEPT,
  exerciseSearch,
  JAM_KEPT,
  jamSearch,
  PLAYER_KEPT,
  playerSearch,
  PROGRESSION_KEPT,
  progressionPlayerSearch,
  readChromaticSearch,
  readExerciseSearch,
  readJamSearch,
  readPlayerSearch,
  readProgressionPlayerSearch,
  readMelodySearch,
  MELODY_KEPT,
  melodySearch,
  readSightReadingSearch,
  readWalkSearch,
  SIGHT_READING_KEPT,
  sightReadingSearch,
  WALK_KEPT,
  walkSearch,
} from './player-search'
import type { Raw } from './read-search'
import { restoreView } from './remember'
import { playerScreens } from './screens'

const restorePiece = restoreView(readPlayerSearch, PLAYER_KEPT)
const restoreWalk = restoreView(readWalkSearch, WALK_KEPT)
const restoreMelody = restoreView(readMelodySearch, MELODY_KEPT)
const restoreSightReading = restoreView(readSightReadingSearch, SIGHT_READING_KEPT)
const restoreExercise = restoreView(readExerciseSearch, EXERCISE_KEPT)

function dealPiece({
  cause,
  location,
  search,
}: {
  readonly cause: 'preload' | 'enter' | 'stay'
  readonly location: { readonly pathname: string; readonly search: Raw }
  readonly search: { readonly piece?: number | undefined }
}): void {
  if (cause === 'preload' || search.piece !== undefined) return
  throw redirect({
    href: `${location.pathname}${defaultStringifySearch({ ...location.search, piece: anotherPiece() })}`,
    replace: true,
  })
}
const playerRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/play/$pieceId',
  notFoundComponent: notFoundIn('songs'),
  ...playerSearch,
  staticData: { engraves: true, pending: 'player', remembered: true },
  beforeLoad: async (context) => {
    const { pieceIn } = await playerScreens()
    if (!pieceIn(context.context.songs, context.context.pieces.getState(), context.params.pieceId))
      throw notFound()
    await ensureContent(context.context.content, 'piece', context.params.pieceId)
    restorePiece(context)
  },
  component: lazyRouteComponent(playerScreens, 'PlayerPage'),
})
const walkRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/walk',
  notFoundComponent: notFoundIn('scales'),
  ...walkSearch,
  staticData: { engraves: true, pending: 'run', remembered: true },
  beforeLoad: (context) => {
    if (!scaleHasChords(context.search.kind)) throw notFound()
    restoreWalk(context)
  },
  component: lazyRouteComponent(playerScreens, 'WalkPlayerPage'),
})
const chromaticRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/chromatic',
  ...chromaticSearch,
  beforeLoad: restoreView(readChromaticSearch, CHROMATIC_KEPT),
  staticData: { engraves: true, pending: 'run', remembered: true },
  component: lazyRouteComponent(playerScreens, 'ChromaticPlayerPage'),
})
const sightReadingRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/sight-reading',
  ...sightReadingSearch,
  staticData: { engraves: true, pending: 'run', remembered: SIGHT_READING_KEPT },
  beforeLoad: (context) => {
    restoreSightReading(context)
    dealPiece(context)
  },
  component: lazyRouteComponent(playerScreens, 'SightReadingPage'),
})
const melodiesByEarRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/melodies-by-ear',
  ...melodySearch,
  staticData: { engraves: true, pending: 'run', remembered: MELODY_KEPT },
  beforeLoad: (context) => {
    restoreMelody(context)
    dealPiece(context)
  },
  component: lazyRouteComponent(playerScreens, 'MelodiesByEarPage'),
})
const jamRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/jam',
  ...jamSearch,
  beforeLoad: restoreView(readJamSearch, JAM_KEPT),
  staticData: { engraves: true, pending: 'run', remembered: true },
  component: lazyRouteComponent(playerScreens, 'JamPlayerPage'),
})
const progressionPlayerRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/progression',
  ...progressionPlayerSearch,
  beforeLoad: restoreView(readProgressionPlayerSearch, PROGRESSION_KEPT),
  staticData: { engraves: true, pending: 'run', remembered: true },
  component: lazyRouteComponent(playerScreens, 'ProgressionPlayerPage'),
})
const exerciseRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/exercise/$exerciseId',
  notFoundComponent: notFoundIn('exercises'),
  ...exerciseSearch,
  staticData: { engraves: true, pending: 'run', remembered: true },
  beforeLoad: async (context) => {
    const { isExerciseId } = await playerScreens()
    if (!isExerciseId(context.params.exerciseId)) throw notFound()
    restoreExercise(context)
  },
  component: lazyRouteComponent(playerScreens, 'ExercisePlayerPage'),
})
const exampleEditRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/lessons/$lessonId/example',
  staticData: { engraves: true, pending: 'player' },
  notFoundComponent: notFoundIn('learn'),
  ...exampleSearch,
  beforeLoad: async ({ params, context }) => {
    await ensureContent(context.content, 'lesson', params.lessonId)
  },
  component: lazyRouteComponent(playerScreens, 'ExampleEditorPage'),
})
const editRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/edit/$pieceId',
  staticData: { engraves: true, pending: 'player' },
  notFoundComponent: notFoundIn('songs'),
  ...editSearch,
  beforeLoad: async ({ params, context }) => {
    void context.signedIn().catch(() => undefined)
    const { editableIn } = await playerScreens()
    if (!editableIn(context.songs, context.pieces.getState(), params.pieceId)) return
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(playerScreens, 'ScoreEditorPage'),
})
const takeRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/edit/$pieceId/takes/$takeId',
  staticData: { engraves: true, pending: 'column' },
  notFoundComponent: TakeNotFound,
  beforeLoad: async ({ params, context }) => {
    const { editableIn, takeIn } = await playerScreens()
    if (!editableIn(context.songs, context.pieces.getState(), params.pieceId)) {
      throw notFound({ routeId: rootRouteId })
    }
    if (!takeIn(context.takes.getState(), params.pieceId, params.takeId)) throw notFound()
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(playerScreens, 'TakePage'),
})

export const playerRoutes = {
  shell: {
    walkRoute,
    chromaticRoute,
    sightReadingRoute,
    melodiesByEarRoute,
    jamRoute,
    exerciseRoute,
    progressionPlayerRoute,
    takeRoute,
  },
  fullScreen: { playerRoute, exampleEditRoute, editRoute },
}
