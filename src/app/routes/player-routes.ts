import { TakeNotFound } from '@/pages/not-found'
import { scaleHasChords } from '@piano/music'
import { createRoute, lazyRouteComponent, notFound, rootRouteId } from '@tanstack/react-router'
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
  readWalkSearch,
  WALK_KEPT,
  walkSearch,
} from './player-search'
import { remembered, restoreView } from './remember'
import { playerScreens } from './screens'

const restorePiece = restoreView(readPlayerSearch, PLAYER_KEPT)
const restoreWalk = restoreView(readWalkSearch, WALK_KEPT)
const restoreExercise = restoreView(readExerciseSearch, EXERCISE_KEPT)
const playerRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/play/$pieceId',
  notFoundComponent: notFoundIn('songs'),
  ...playerSearch,
  staticData: { pending: 'player', remembered: true },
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
  staticData: { pending: 'run', remembered: true },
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
  ...remembered(readChromaticSearch, CHROMATIC_KEPT),
  staticData: { pending: 'run', remembered: true },
  component: lazyRouteComponent(playerScreens, 'ChromaticPlayerPage'),
})
const jamRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/jam',
  ...jamSearch,
  ...remembered(readJamSearch, JAM_KEPT),
  staticData: { pending: 'run', remembered: true },
  component: lazyRouteComponent(playerScreens, 'JamPlayerPage'),
})
const progressionPlayerRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/progression',
  ...progressionPlayerSearch,
  ...remembered(readProgressionPlayerSearch, PROGRESSION_KEPT),
  staticData: { pending: 'run', remembered: true },
  component: lazyRouteComponent(playerScreens, 'ProgressionPlayerPage'),
})
const exerciseRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/exercise/$exerciseId',
  notFoundComponent: notFoundIn('exercises'),
  ...exerciseSearch,
  staticData: { pending: 'run', remembered: true },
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
  staticData: { pending: 'player' },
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
  staticData: { pending: 'player' },
  notFoundComponent: notFoundIn('songs'),
  ...editSearch,
  beforeLoad: async ({ params, context }) => {
    const { editableIn } = await playerScreens()
    if (!editableIn(context.songs, context.pieces.getState(), params.pieceId)) return
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(playerScreens, 'ScoreEditorPage'),
})
const takeRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/edit/$pieceId/takes/$takeId',
  staticData: { pending: 'player' },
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
  shell: { walkRoute, chromaticRoute, jamRoute, exerciseRoute, progressionPlayerRoute, takeRoute },
  fullScreen: { playerRoute, exampleEditRoute, editRoute },
}
