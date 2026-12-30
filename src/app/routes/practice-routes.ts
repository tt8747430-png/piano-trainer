import { createRoute, lazyRouteComponent, notFound, redirect } from '@tanstack/react-router'
import { validateNewPatternSearch } from './accompaniment-search'
import { chordPlayerSearch, readChordPlayerSearch } from './chord-player-search'
import { ensureContent } from './content'
import {
  CHORDS_KEPT,
  chordsSearch,
  intervalsSearch,
  progressionSearch,
  progressionsSearch,
  readChordsSearch,
  readIntervalsSearch,
  readScalesSearch,
  SCALES_KEPT,
  scalesSearch,
} from './explorer-search'
import { notFoundIn, shellRoute, fullScreenRoute } from './layout-routes'
import {
  exercisePageSearch,
  PRACTICE_LIBRARY_KEPT,
  exercisesSearch,
  practiceLibrarySearch,
  readExercisesSearch,
  readPracticeLibrarySearch,
  readTrainerSearch,
  trainerSearch,
} from './practice-search'
import { remembered, restoreView } from './remember'
import {
  songsScreens,
  explorerScreens,
  toolScreens,
  chordPlayerScreens,
  accompanimentScreens,
  practiceScreens,
} from './screens'
import {
  CHORD_FINDER_KEPT,
  chordFinderSearch,
  circleSearch,
  readChordFinderSearch,
} from './tool-search'
import { voicingSearch, voicingsSearch } from './voicing-search'

const practiceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice',
  staticData: { pending: 'practice' },
  component: lazyRouteComponent(practiceScreens, 'PracticePage'),
})
const exercisesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/exercises',
  ...exercisesSearch,
  ...remembered(readExercisesSearch, PRACTICE_LIBRARY_KEPT, PRACTICE_LIBRARY_KEPT),
  staticData: { pending: 'library', remembered: PRACTICE_LIBRARY_KEPT },
  component: lazyRouteComponent(practiceScreens, 'ExercisesPage'),
})
const exerciseInfoRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/exercises/$exerciseId',
  staticData: { pending: 'keys' },
  notFoundComponent: notFoundIn('exercises'),
  ...exercisePageSearch,
  beforeLoad: async (context) => {
    const { isExerciseId } = await practiceScreens()
    if (!isExerciseId(context.params.exerciseId)) throw notFound()
  },
  component: lazyRouteComponent(practiceScreens, 'ExercisePage'),
})
const restoreTrainer = restoreView(readTrainerSearch, [])
const trainerRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/trainer/$trainerId',
  notFoundComponent: notFoundIn('practice'),
  ...trainerSearch,
  staticData: { pending: 'trainer', remembered: true },
  beforeLoad: async (context) => {
    const { isTrainerId, ownTrainerView, trainerOf } = await practiceScreens()
    const { trainerId } = context.params
    if (!isTrainerId(trainerId)) throw notFound()
    restoreTrainer(context)
    const own = ownTrainerView(trainerOf(trainerId), context.search)
    if (own !== context.search) {
      throw redirect({
        to: '/practice/trainer/$trainerId',
        params: { trainerId },
        search: own,
        replace: true,
      })
    }
  },
  component: lazyRouteComponent(practiceScreens, 'TrainerPage'),
})
const studyRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/studies/$pieceId',
  staticData: { pending: 'song' },
  notFoundComponent: notFoundIn('accompaniment'),
  beforeLoad: async ({ params, context }) => {
    const { entryIn } = await songsScreens()
    if (entryIn(context.songs, context.pieces.getState(), params.pieceId)?.kind !== 'study')
      throw notFound()
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'PiecePage'),
})
const studySectionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/studies/$pieceId/sections/$section',
  notFoundComponent: notFoundIn('accompaniment'),
  beforeLoad: async ({ params, context }) => {
    const { sectionIn } = await songsScreens()
    const { pieceId, section } = params
    if (!sectionIn(context.songs, context.pieces.getState(), pieceId, section, 'practice'))
      throw notFound()
    await ensureContent(context.content, 'piece', pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'SectionPage'),
})
const chordsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/chords',
  ...chordsSearch,
  ...remembered(readChordsSearch, CHORDS_KEPT),
  staticData: { pending: 'high-keys', remembered: true },
  component: lazyRouteComponent(explorerScreens, 'ChordsPage'),
})
const voicingsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/chords/voicings',
  ...voicingsSearch,
  component: lazyRouteComponent(explorerScreens, 'VoicingsPage'),
})
const voicingRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/chords/voicings/$voicingId',
  staticData: { pending: 'keys' },
  ...voicingSearch,
  component: lazyRouteComponent(explorerScreens, 'VoicingPage'),
})
const scalesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/scales',
  ...scalesSearch,
  ...remembered(readScalesSearch, SCALES_KEPT),
  staticData: { pending: 'keys', remembered: true },
  component: lazyRouteComponent(explorerScreens, 'ScalesPage'),
})
const intervalsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/intervals',
  ...intervalsSearch,
  ...remembered(readIntervalsSearch, []),
  staticData: { pending: 'keys', remembered: true },
  component: lazyRouteComponent(explorerScreens, 'IntervalsPage'),
})
const progressionsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/progressions',
  ...practiceLibrarySearch,
  ...remembered(readPracticeLibrarySearch, PRACTICE_LIBRARY_KEPT, PRACTICE_LIBRARY_KEPT),
  staticData: { pending: 'library', remembered: PRACTICE_LIBRARY_KEPT },
  component: lazyRouteComponent(explorerScreens, 'ProgressionsPage'),
})
const progressionLineRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/progressions/line',
  ...progressionsSearch,
  component: lazyRouteComponent(explorerScreens, 'ProgressionLinePage'),
})
const progressionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/progressions/$progressionId',
  staticData: { pending: 'keys' },
  notFoundComponent: notFoundIn('progressions'),
  ...progressionSearch,
  beforeLoad: ({ params, context }) => {
    if (!context.progressions.item(params.progressionId)) throw notFound()
  },
  component: lazyRouteComponent(explorerScreens, 'ProgressionPage'),
})
const progressionEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/progressions/$progressionId/edit',
  component: lazyRouteComponent(explorerScreens, 'ProgressionEditorPage'),
})
const chordFinderRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/chord-finder',
  ...chordFinderSearch,
  ...remembered(readChordFinderSearch, CHORD_FINDER_KEPT),
  staticData: { pending: 'keys', remembered: true },
  component: lazyRouteComponent(toolScreens, 'ChordFinderPage'),
})
const chordPlayerRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/practice/chord-player',
  ...chordPlayerSearch,
  ...remembered(readChordPlayerSearch, [], ['sheet', 'panel', 'keys', 'show']),
  staticData: {
    pending: 'chart',
    remembered: ['sheet', 'panel', 'keys', 'show'],
    edgeToEdge: true,
  },
  component: lazyRouteComponent(chordPlayerScreens, 'ChordPlayerPage'),
})
const metronomeRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/metronome',
  staticData: { pending: 'tempo' },
  component: lazyRouteComponent(toolScreens, 'MetronomePage'),
})
const circleOfFifthsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/circle-of-fifths',
  ...circleSearch,
  component: lazyRouteComponent(toolScreens, 'CircleOfFifthsPage'),
})
const tunerRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/tuner',
  component: lazyRouteComponent(toolScreens, 'TunerPage'),
})
const accompanimentRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment',
  ...practiceLibrarySearch,
  ...remembered(readPracticeLibrarySearch, PRACTICE_LIBRARY_KEPT, PRACTICE_LIBRARY_KEPT),
  staticData: { pending: 'library', remembered: PRACTICE_LIBRARY_KEPT },
  component: lazyRouteComponent(accompanimentScreens, 'AccompanimentPage'),
})
const newPatternRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/patterns/new',
  validateSearch: validateNewPatternSearch,
  component: lazyRouteComponent(accompanimentScreens, 'NewPatternPage'),
})
const patternRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/patterns/$patternId',
  staticData: { pending: 'keys' },
  notFoundComponent: notFoundIn('accompaniment'),
  beforeLoad: ({ params, context }) => {
    if (!context.patterns.item(params.patternId)) throw notFound()
  },
  component: lazyRouteComponent(accompanimentScreens, 'PatternPage'),
})
const editPatternRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/patterns/$patternId/edit',
  notFoundComponent: notFoundIn('accompaniment'),
  beforeLoad: ({ params, context }) => {
    if (context.patterns.editing(params.patternId)) return
    if (!context.patterns.item(params.patternId)) throw notFound()
    throw redirect({
      to: '/practice/accompaniment/patterns/$patternId',
      params: { patternId: params.patternId },
      replace: true,
    })
  },
  component: lazyRouteComponent(accompanimentScreens, 'EditPatternPage'),
})

export const practiceRoutes = {
  shell: {
    practiceRoute,
    exercisesRoute,
    exerciseInfoRoute,
    trainerRoute,
    studyRoute,
    studySectionRoute,
    chordsRoute,
    voicingsRoute,
    voicingRoute,
    scalesRoute,
    intervalsRoute,
    progressionsRoute,
    progressionLineRoute,
    progressionRoute,
    progressionEditRoute,
    chordFinderRoute,
    metronomeRoute,
    circleOfFifthsRoute,
    tunerRoute,
    accompanimentRoute,
    newPatternRoute,
    patternRoute,
    editPatternRoute,
  },
  fullScreen: { chordPlayerRoute },
}
