import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  notFound,
  redirect,
  rootRouteId,
  useLocation,
  type AnyRoute,
  type RouterHistory,
} from '@tanstack/react-router'
import { NAMESPACES, preloadWords } from '@/shared/i18n'
import type { Patterns, PersonalPatternsStore } from '@/entities/pattern'
import type { Progressions } from '@/entities/progression-library'
import type { LibraryStore } from '@/entities/library'
import type { Courses } from '@/entities/course'
import type { Lessons } from '@/entities/lesson'
import type { PracticeLibraryStore } from '@/entities/practice-library'
import type { PiecesStore, Songs } from '@/entities/piece'
import type { TakesStore } from '@/entities/take'
import type { ViewsStore } from '@/entities/views'
import type { AuthGateway } from '@/shared/api/auth'
import type { ContentPort } from '@/shared/api/content'
import { isAdminSection } from '@/widgets/settings-screen'
import { rememberView } from '@/features/preferences'
import { NotFoundPage, TakeNotFound, wayBackFrom, type NotFoundWay } from '@/pages/not-found'
import { scaleHasChords } from '@piano/music'
import { AppShell } from './AppShell'
import { FullScreenLayout } from './FullScreenLayout'
import { FULL_SCREEN_SCROLLER } from './full-screen-scroll'
import { adminsOnly, forAdmins } from './admin-gate/admin-gate'
import { RootLayout } from './RootLayout'
import { opensAsDialog } from './settings-dialog/background'
import { RouteError } from './RouteError'
import { RoutePending, type PendingShape } from './RoutePending'
import { callbackSearch } from './routes/account-search'
import { ensureContent, onDevice } from './routes/content'
import { validateNewPatternSearch } from './routes/accompaniment-search'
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
} from './routes/explorer-search'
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
} from './routes/player-search'
import { learnEditSearch, lessonSearch } from './routes/learn-search'
import {
  exercisePageSearch,
  PRACTICE_LIBRARY_KEPT,
  exercisesSearch,
  practiceLibrarySearch,
  readExercisesSearch,
  readPracticeLibrarySearch,
  readTrainerSearch,
  trainerSearch,
  validateCheckSearch,
} from './routes/practice-search'
import { querySearch } from './routes/query-search'
import {
  songsHomeSearch,
  allSongsSearch,
  playlistSearch,
  validateJoinGroupSearch,
  validateSharedSongSearch,
} from './routes/songs-search'
import { remembered, restoreView } from './routes/remember'
import { toPlaylistPath } from './routes/moved-paths'
import {
  CHORD_FINDER_KEPT,
  chordFinderSearch,
  circleSearch,
  readChordFinderSearch,
} from './routes/tool-search'
import { voicingSearch, voicingsSearch } from './routes/voicing-search'
import { chordPlayerSearch, readChordPlayerSearch } from './routes/chord-player-search'
import { adminScreens, designScreens, settingsScreens, withWords } from './routes/with-words'
import { ShellLayout } from './ShellLayout'

const warmCovers = () =>
  void import('@piano/ui/music').then(({ warmOpenings }) => warmOpenings()).catch(() => undefined)
const homeScreens = () => {
  warmCovers()
  return withWords(import('@/pages/learn'), ['learn', 'music'])
}
const searchScreens = () =>
  withWords(import('@/pages/search'), [
    'search',
    'learn',
    'songs',
    'piece',
    'practice',
    'music',
    'account',
  ])
const songsScreens = () => {
  warmCovers()
  return withWords(import('./routes/songs-screens'), ['songs', 'piece', 'music', 'editor'])
}
const groupsScreens = () => withWords(import('@/pages/groups'), ['songs'])
const playerScreens = () =>
  withWords(import('./routes/player-screens'), ['player', 'music', 'piece', 'songs', 'editor'])
const learnScreens = () =>
  withWords(import('./routes/learn-screens'), [
    'learn',
    'music',
    'editor',
    'songs',
    'piece',
    'player',
    'practice',
  ])
const lessonEditorScreens = () =>
  withWords(import('@/pages/lesson-editor'), ['learn', 'music', 'songs', 'editor'])
const explorerScreens = () =>
  withWords(import('./routes/explorer-screens'), ['practice', 'music', 'player', 'piece', 'songs'])
const toolScreens = () =>
  withWords(import('./routes/tool-screens'), ['practice', 'music', 'player'])
const chordPlayerScreens = () =>
  withWords(import('@/pages/chord-player'), ['practice', 'player', 'piece', 'songs', 'music'])
const accompanimentScreens = () =>
  withWords(import('./routes/accompaniment-screens'), [
    'practice',
    'music',
    'player',
    'piece',
    'songs',
    'editor',
  ])
const practiceScreens = () =>
  withWords(import('./routes/practice-screens'), ['practice', 'quiz', 'music', 'player', 'learn'])

function NotFoundScreen() {
  const { pathname } = useLocation()
  return (
    <AppShell>
      <NotFoundPage way={wayBackFrom(pathname)} />
    </AppShell>
  )
}

function notFoundIn(way: NotFoundWay) {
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
}

const rootRoute = createRootRouteWithContext<RouterContext>()({
  component: RootLayout,
  notFoundComponent: NotFoundScreen,
})

const shellRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'shell',
  component: ShellLayout,
})
const learnRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/',
  component: lazyRouteComponent(homeScreens, 'LearnPage'),
})
const levelRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/levels/$levelId',
  notFoundComponent: notFoundIn('learn'),
  ...learnEditSearch,
  beforeLoad: async ({ params }) => {
    const { journeyById } = await learnScreens()
    if (!journeyById(params.levelId)) throw notFound()
  },
  component: lazyRouteComponent(homeScreens, 'LevelPage'),
})
const coursesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses',
  ...learnEditSearch,
  component: lazyRouteComponent(homeScreens, 'CoursesPage'),
})
const settingsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/settings',
  ...opensAsDialog,
  component: lazyRouteComponent(settingsScreens, 'SettingsPage'),
})
const adminRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, location }) => {
    await adminsOnly({ context })
    opensAsDialog.beforeLoad({ location })
  },
  component: forAdmins(async () => (await adminScreens()).AdminPage),
})
const adminSectionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/$section',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, params, location }) => {
    await adminsOnly({ context })
    if (!isAdminSection(params.section)) throw notFound()
    opensAsDialog.beforeLoad({ location })
  },
  component: forAdmins(async () => (await adminScreens()).AdminSectionPage),
})
const adminGroupRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/groups/$group',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, location }) => {
    await adminsOnly({ context })
    opensAsDialog.beforeLoad({ location })
  },
  component: forAdmins(async () => (await adminScreens()).AdminSectionPage),
})
const adminTextRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/texts/$kind/$textId',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, params }) => {
    await adminsOnly({ context })
    const { isTextKind } = await adminScreens()
    if (!isTextKind(params.kind)) throw notFound()
  },
  component: forAdmins(async () => (await adminScreens()).TextEditorPage),
})
const profileRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile',
  component: lazyRouteComponent(settingsScreens, 'ProfilePage'),
})
const streakRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/streak',
  component: lazyRouteComponent(settingsScreens, 'StreakPage'),
})
const badgesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/badges',
  component: lazyRouteComponent(settingsScreens, 'BadgesPage'),
})
const badgeRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/badges/$badgeId',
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
  component: lazyRouteComponent(settingsScreens, 'AchievementsPage'),
})
const achievementRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/achievements/$achievementId',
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
  component: lazyRouteComponent(settingsScreens, 'HistoryPage'),
})
const runRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/history/$runId',
  component: lazyRouteComponent(settingsScreens, 'RunPage'),
})
const notificationsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/profile/notifications',
  component: lazyRouteComponent(settingsScreens, 'NotificationsPage'),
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
const searchRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/search',
  ...querySearch,
  component: lazyRouteComponent(searchScreens, 'SearchPage'),
})
const songsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs',
  ...songsHomeSearch,
  component: lazyRouteComponent(songsScreens, 'SongsPage'),
})
const publicSongRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/public/$itemId',
  staticData: { pending: 'score' },
  component: lazyRouteComponent(songsScreens, 'PublicSongPage'),
})
const groupsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/groups',
  component: lazyRouteComponent(groupsScreens, 'GroupsPage'),
})
const joinGroupRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/groups/join',
  validateSearch: validateJoinGroupSearch,
  component: lazyRouteComponent(groupsScreens, 'JoinGroupPage'),
})
const groupRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/groups/$groupId',
  component: lazyRouteComponent(groupsScreens, 'GroupPage'),
})
const sharedPlaylistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared-playlists/$sharedId',
  ...querySearch,
  component: lazyRouteComponent(groupsScreens, 'SharedPlaylistPage'),
})
const sharedSongRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared',
  staticData: { pending: 'score' },
  validateSearch: validateSharedSongSearch,
  component: lazyRouteComponent(songsScreens, 'SharedSongPage'),
})
const pieceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/$pieceId',
  staticData: { pending: 'song' },
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { entryIn, shelfOf } = await songsScreens()
    const entry = entryIn(context.songs, context.pieces.getState(), params.pieceId)
    if (!entry || shelfOf(entry.kind) !== 'songs') throw notFound()
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'PiecePage'),
})
const movedPlaylistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/folders/$',
  beforeLoad: toPlaylistPath,
})
const movedSharedPlaylistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared-folders/$',
  beforeLoad: toPlaylistPath,
})
const playlistRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/playlists/$playlistId',
  notFoundComponent: notFoundIn('songs'),
  ...playlistSearch,
  beforeLoad: async ({ params, context }) => {
    const { playlistIn } = await songsScreens()
    const { songs, library } = context
    if (!playlistIn(songs, library.getState(), params.playlistId)) throw notFound()
  },
  component: lazyRouteComponent(songsScreens, 'PlaylistPage'),
})
const playlistArchivedRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/playlists/$playlistId/archived',
  ...querySearch,
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { playlistIn } = await songsScreens()
    const { songs, library } = context
    if (!playlistIn(songs, library.getState(), params.playlistId)) throw notFound()
  },
  component: lazyRouteComponent(songsScreens, 'PlaylistArchivedPage'),
})
const allSongsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/all',
  ...allSongsSearch,
  component: lazyRouteComponent(songsScreens, 'AllSongsPage'),
})
const archiveRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/archive',
  ...querySearch,
  component: lazyRouteComponent(songsScreens, 'ArchivePage'),
})
const trashRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/trash',
  ...querySearch,
  component: lazyRouteComponent(songsScreens, 'TrashPage'),
})
const sectionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/$pieceId/sections/$section',
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { sectionIn } = await songsScreens()
    const { pieceId, section } = params
    if (!sectionIn(context.songs, context.pieces.getState(), pieceId, section, 'songs'))
      throw notFound()
    await ensureContent(context.content, 'piece', pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'SectionPage'),
})

const practiceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice',
  component: lazyRouteComponent(practiceScreens, 'PracticePage'),
})
const exercisesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/exercises',
  ...exercisesSearch,
  ...remembered(readExercisesSearch, PRACTICE_LIBRARY_KEPT, PRACTICE_LIBRARY_KEPT),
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
  staticData: { remembered: true },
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
  staticData: { pending: 'stage', remembered: true },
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
    if (!context.patterns.editing(params.patternId)) throw notFound()
  },
  component: lazyRouteComponent(accompanimentScreens, 'EditPatternPage'),
})
async function findLesson({ lessons }: RouterContext, lessonId: string): Promise<void> {
  if (!lessons.item(lessonId)) throw notFound()
  await onDevice(lessons.ready(lessonId), 'lesson', lessonId)
}

function findCourse({ courses }: RouterContext, courseId: string): void {
  if (!courses.item(courseId)) throw notFound()
}

const lessonRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/lessons/$lessonId',
  staticData: { pending: 'lesson' },
  notFoundComponent: notFoundIn('learn'),
  ...lessonSearch,
  beforeLoad: ({ params, context }) => findLesson(context, params.lessonId),
  component: lazyRouteComponent(learnScreens, 'LessonPage'),
})
const glossaryRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/glossary',
  ...querySearch,
  component: lazyRouteComponent(learnScreens, 'GlossaryPage'),
})
const courseRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: ({ params, context }) => findCourse(context, params.courseId),
  staticData: { pending: 'course' },
  component: lazyRouteComponent(learnScreens, 'CoursePage'),
})
const courseLessonRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId/$lessonId',
  staticData: { pending: 'lesson' },
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ params, context }) => {
    const { courseLesson } = await learnScreens()
    if (!courseLesson(params.courseId, params.lessonId)) throw notFound()
    await ensureContent(context.content, 'lesson', `${params.courseId}/${params.lessonId}`)
  },
  component: lazyRouteComponent(learnScreens, 'CourseLessonPage'),
})

const courseEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId/edit',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: ({ params, context }) => {
    if (context.courses.missing(params.courseId)) throw notFound()
  },
  component: lazyRouteComponent(lessonEditorScreens, 'CourseEditorPage'),
})
const lessonEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/lessons/$lessonId/edit',
  notFoundComponent: notFoundIn('learn'),
  ...lessonSearch,
  beforeLoad: async ({ params, context }) => {
    if (context.lessons.missing(params.lessonId)) throw notFound()
    if (context.lessons.item(params.lessonId)) await findLesson(context, params.lessonId)
    else await ensureContent(context.content, 'lesson', params.lessonId)
  },
  component: lazyRouteComponent(lessonEditorScreens, 'LessonEditorPage'),
})
const courseLessonEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId/$lessonId/edit',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ params, context }) => {
    await ensureContent(context.content, 'lesson', `${params.courseId}/${params.lessonId}`)
  },
  component: lazyRouteComponent(lessonEditorScreens, 'CourseLessonEditorPage'),
})

const fullScreenRoute = createRoute({
  getParentRoute: () => rootRoute,
  id: 'full-screen',
  component: FullScreenLayout,
  staticData: { fullScreen: true },
})
const designSystemRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/docs/design-system',
  staticData: { edgeToEdge: true, pending: 'docs' },
  beforeLoad: adminsOnly,
  component: forAdmins(async () => (await designScreens()).DesignSystemPage),
})
const designSystemPageRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/docs/design-system/$page',
  staticData: { edgeToEdge: true, pending: 'docs' },
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ context, params }) => {
    await adminsOnly({ context })
    const { isDesignPage } = await designScreens()
    if (!isDesignPage(params.page)) throw notFound()
  },
  component: forAdmins(async () => (await designScreens()).DesignSystemPage),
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
  staticData: { pending: 'score' },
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

const checkRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/check',
  notFoundComponent: notFoundIn('learn'),
  validateSearch: validateCheckSearch,
  beforeLoad: async ({ search }) => {
    const { checkIn } = await practiceScreens()
    if (!search.of || !checkIn(search.of)) throw notFound()
  },
  component: lazyRouteComponent(practiceScreens, 'CheckPage'),
})

const routeTree = rootRoute.addChildren([
  shellRoute.addChildren([
    learnRoute,
    levelRoute,
    coursesRoute,
    profileRoute,
    historyRoute,
    runRoute,
    streakRoute,
    badgesRoute,
    badgeRoute,
    achievementsRoute,
    achievementRoute,
    notificationsRoute,
    adminRoute,
    adminSectionRoute,
    adminGroupRoute,
    adminTextRoute,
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
    changePasswordRoute,
    emailRoute,
    profilePrivacyRoute,
    howToUseRoute,
    feedbackRoute,
    aboutRoute,
    midiSettingsRoute,
    bluetoothRoute,
    searchRoute,
    songsRoute,
    sharedSongRoute,
    groupsRoute,
    joinGroupRoute,
    groupRoute,
    sharedPlaylistRoute,
    publicSongRoute,
    pieceRoute,
    playlistRoute,
    movedPlaylistRoute,
    movedSharedPlaylistRoute,
    allSongsRoute,
    archiveRoute,
    trashRoute,
    playlistArchivedRoute,
    sectionRoute,
    courseRoute,
    chordsRoute,
    voicingsRoute,
    voicingRoute,
    scalesRoute,
    intervalsRoute,
    progressionsRoute,
    progressionLineRoute,
    progressionRoute,
    progressionEditRoute,
    accompanimentRoute,
    newPatternRoute,
    patternRoute,
    editPatternRoute,
    lessonRoute,
    glossaryRoute,
    courseLessonRoute,
    lessonEditRoute,
    courseLessonEditRoute,
    courseEditRoute,
    practiceRoute,
    exercisesRoute,
    exerciseInfoRoute,
    chordFinderRoute,
    metronomeRoute,
    circleOfFifthsRoute,
    tunerRoute,
    trainerRoute,
    studyRoute,
    studySectionRoute,
    takeRoute,
    checkRoute,
    walkRoute,
    chromaticRoute,
    jamRoute,
    progressionPlayerRoute,
  ]),
  fullScreenRoute.addChildren([
    designSystemRoute,
    designSystemPageRoute,
    signInRoute,
    signUpRoute,
    forgotPasswordRoute,
    newPasswordRoute,
    authCallbackRoute,
    playerRoute,
    exerciseRoute,
    editRoute,
    exampleEditRoute,
    chordPlayerRoute,
  ]),
])

export function createAppRouter({
  history,
  views,
  patterns,
  personalPatterns,
  pieces,
  songs,
  takes,
  library,
  practiceLibrary,
  progressions,
  lessons,
  courses,
  content,
  signedIn,
}: RouterContext & { history?: RouterHistory }) {
  const router = createRouter({
    routeTree,
    history,
    context: {
      views,
      patterns,
      personalPatterns,
      pieces,
      songs,
      takes,
      library,
      practiceLibrary,
      progressions,
      lessons,
      courses,
      content,
      signedIn,
    },
    defaultPreload: 'intent',
    defaultErrorComponent: RouteError,
    defaultPendingComponent: RoutePending,
    defaultPendingMs: 300,
    scrollRestoration: true,
    scrollToTopSelectors: [FULL_SCREEN_SCROLLER],
  })
  router.subscribe('onResolved', ({ toLocation }) => {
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
    rememberView(views, toLocation.pathname, Object.fromEntries(own))
  })
  const warm = router.subscribe('onResolved', () => {
    warm()
    setTimeout(() => {
      for (const path of FIRST_TAPS) {
        const route = router.routesByPath[path]
        void router.loadRouteChunk(route)
      }
      void songsScreens()
        .then(({ readyCovers }) => readyCovers())
        .catch(() => undefined)
      void preloadWords(READER_WORDS).catch(() => undefined)
    }, WARM_AFTER_MS)
  })
  return router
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
    fullScreen?: true
    edgeToEdge?: true
    remembered?: true | readonly string[]
  }
}
