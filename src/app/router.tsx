import {
  createRootRouteWithContext,
  createRoute,
  createRouter,
  lazyRouteComponent,
  notFound,
  redirect,
  rootRouteId,
  type AnyRoute,
  type RouterHistory,
} from '@tanstack/react-router'
import {
  isOwnPatternId,
  isPatternRef,
  selectOwnPattern,
  type PatternsStore,
} from '@/entities/pattern'
import type { LibraryStore } from '@/entities/library'
import type { LearnerCoursesStore } from '@/entities/course'
import type { PracticeLibraryStore } from '@/entities/practice-library'
import type { PiecesStore } from '@/entities/piece'
import type { TakesStore } from '@/entities/take'
import type { ViewsStore } from '@/entities/views'
import type { ContentPort } from '@/shared/api/content'
import { rememberView } from '@/features/preferences'
import { NotFoundPage, TakeNotFound, type NotFoundWay } from '@/pages/not-found'
import { scaleHasChords } from '@/shared/lib/music'
import { AppShell } from './AppShell'
import { FullScreenLayout } from './FullScreenLayout'
import { FULL_SCREEN_SCROLLER } from './full-screen-scroll'
import { RootLayout } from './RootLayout'
import { opensAsDialog } from './settings-dialog/background'
import { RouteError } from './RouteError'
import { RoutePending } from './RoutePending'
import { callbackSearch } from './routes/account-search'
import { ensureContent } from './routes/content'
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
import {
  learnEditSearch,
  lessonSearch,
  readYoursSearch,
  YOURS_KEPT,
  yoursSearch,
} from './routes/learn-search'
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
import { searchSearch } from './routes/search-search'
import {
  songsHomeSearch,
  allSongsSearch,
  folderSearch,
  validateJoinGroupSearch,
  validateSharedSongSearch,
} from './routes/songs-search'
import { remembered, restoreView } from './routes/remember'
import {
  CHORD_FINDER_KEPT,
  chordFinderSearch,
  circleSearch,
  readChordFinderSearch,
} from './routes/tool-search'
import { voicingSearch, voicingsSearch } from './routes/voicing-search'
import { chordPlayerSearch, readChordPlayerSearch } from './routes/chord-player-search'
import { ShellLayout } from './ShellLayout'

const homeScreens = () => import('./routes/home-screens')
const settingsScreens = () => import('./routes/settings-screens')
const adminScreens = () => import('./routes/admin-screens')
const searchScreens = () => import('./routes/search-screens')
const songsScreens = () => import('./routes/songs-screens')
const groupsScreens = () => import('./routes/groups-screens')
const playerScreens = () => import('./routes/player-screens')
const learnScreens = () => import('./routes/learn-screens')
const lessonEditorScreens = () => import('./routes/lesson-editor-screens')
const explorerScreens = () => import('./routes/explorer-screens')
const toolScreens = () => import('./routes/tool-screens')
const chordPlayerScreens = () => import('./routes/chord-player-screens')
const accompanimentScreens = () => import('./routes/accompaniment-screens')
const practiceScreens = () => import('./routes/practice-screens')

function NotFoundScreen() {
  return (
    <AppShell>
      <NotFoundPage way="learn" />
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
  readonly patterns: PatternsStore
  readonly pieces: PiecesStore
  readonly takes: TakesStore
  readonly library: LibraryStore
  readonly practiceLibrary: PracticeLibraryStore
  readonly learnerCourses: LearnerCoursesStore
  readonly content: ContentPort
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
const yoursRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/your-lessons',
  ...yoursSearch,
  ...remembered(readYoursSearch, YOURS_KEPT, YOURS_KEPT),
  component: lazyRouteComponent(homeScreens, 'YoursPage'),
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
  ...opensAsDialog,
  component: lazyRouteComponent(adminScreens, 'AdminPage'),
})
const adminSectionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/$section',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ params, location }) => {
    const { isAdminSection } = await adminScreens()
    if (!isAdminSection(params.section)) throw notFound()
    opensAsDialog.beforeLoad({ location })
  },
  component: lazyRouteComponent(adminScreens, 'AdminSectionPage'),
})
const adminGroupRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/groups/$group',
  ...opensAsDialog,
  component: lazyRouteComponent(adminScreens, 'AdminSectionPage'),
})
const adminTextRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/admin/texts/$kind/$textId',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ params }) => {
    const { isTextKind } = await adminScreens()
    if (!isTextKind(params.kind)) throw notFound()
  },
  component: lazyRouteComponent(adminScreens, 'TextEditorPage'),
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
  notFoundComponent: notFoundIn('learn'),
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
  notFoundComponent: notFoundIn('learn'),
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
  component: lazyRouteComponent(settingsScreens, 'PrivacyPage'),
})
const termsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/legal/terms',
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
const signInRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/account/sign-in',
  component: lazyRouteComponent(settingsScreens, 'SignInPage'),
})
const signUpRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/account/create',
  component: lazyRouteComponent(settingsScreens, 'SignUpPage'),
})
const forgotPasswordRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/account/forgot',
  component: lazyRouteComponent(settingsScreens, 'ForgotPasswordPage'),
})
const newPasswordRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/account/new-password',
  component: lazyRouteComponent(settingsScreens, 'NewPasswordPage'),
})
const authCallbackRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/auth/callback',
  ...callbackSearch,
  component: lazyRouteComponent(settingsScreens, 'AuthCallbackPage'),
})
const searchRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/search',
  ...searchSearch,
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
const sharedFolderRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared-folders/$sharedId',
  component: lazyRouteComponent(groupsScreens, 'SharedFolderPage'),
})
const sharedSongRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/shared',
  validateSearch: validateSharedSongSearch,
  component: lazyRouteComponent(songsScreens, 'SharedSongPage'),
})
const pieceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/$pieceId',
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { entryIn, shelfOf } = await songsScreens()
    const entry = entryIn(context.pieces.getState(), params.pieceId)
    if (!entry || shelfOf(entry.kind) !== 'songs') throw notFound()
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'PiecePage'),
})
const folderRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/folders/$folderId',
  notFoundComponent: notFoundIn('songs'),
  ...folderSearch,
  beforeLoad: async ({ params, context }) => {
    const { folderIn } = await songsScreens()
    const { pieces, library } = context
    if (!folderIn(pieces.getState(), library.getState(), params.folderId)) throw notFound()
  },
  component: lazyRouteComponent(songsScreens, 'FolderPage'),
})
const folderArchivedRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/folders/$folderId/archived',
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { folderIn } = await songsScreens()
    const { pieces, library } = context
    if (!folderIn(pieces.getState(), library.getState(), params.folderId)) throw notFound()
  },
  component: lazyRouteComponent(songsScreens, 'FolderArchivedPage'),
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
  component: lazyRouteComponent(songsScreens, 'ArchivePage'),
})
const trashRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/trash',
  component: lazyRouteComponent(songsScreens, 'TrashPage'),
})
const sectionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/songs/$pieceId/sections/$section',
  notFoundComponent: notFoundIn('songs'),
  beforeLoad: async ({ params, context }) => {
    const { sectionIn } = await songsScreens()
    const { pieceId, section } = params
    if (!sectionIn(context.pieces.getState(), pieceId, section, 'songs')) throw notFound()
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
  notFoundComponent: notFoundIn('learn'),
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
  notFoundComponent: notFoundIn('accompaniment'),
  beforeLoad: async ({ params, context }) => {
    const { entryIn } = await songsScreens()
    if (entryIn(context.pieces.getState(), params.pieceId)?.kind !== 'study') throw notFound()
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
    if (!sectionIn(context.pieces.getState(), pieceId, section, 'practice')) throw notFound()
    await ensureContent(context.content, 'piece', pieceId)
  },
  component: lazyRouteComponent(songsScreens, 'SectionPage'),
})
const chordsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/chords',
  ...chordsSearch,
  ...remembered(readChordsSearch, CHORDS_KEPT),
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
  ...voicingSearch,
  component: lazyRouteComponent(explorerScreens, 'VoicingPage'),
})
const scalesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/scales',
  ...scalesSearch,
  ...remembered(readScalesSearch, SCALES_KEPT),
  component: lazyRouteComponent(explorerScreens, 'ScalesPage'),
})
const intervalsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/intervals',
  ...intervalsSearch,
  ...remembered(readIntervalsSearch, []),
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
  notFoundComponent: notFoundIn('progressions'),
  ...progressionSearch,
  beforeLoad: async ({ params, context }) => {
    const { isProgressionThere } = await explorerScreens()
    const own = context.practiceLibrary.getState().progressions
    if (!isProgressionThere(params.progressionId, own)) throw notFound()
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
  component: lazyRouteComponent(toolScreens, 'ChordFinderPage'),
})

const chordPlayerRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/practice/chord-player',
  ...chordPlayerSearch,
  ...remembered(readChordPlayerSearch, [], ['sheet', 'panel', 'keys', 'show']),
  staticData: { remembered: ['sheet', 'panel', 'keys', 'show'], edgeToEdge: true },
  component: lazyRouteComponent(chordPlayerScreens, 'ChordPlayerPage'),
})

const metronomeRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/metronome',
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
const inBook = (ref: string, patterns: PatternsStore) =>
  isPatternRef(ref) &&
  (!isOwnPatternId(ref) || selectOwnPattern(ref)(patterns.getState()) !== undefined)
const newPatternRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/patterns/new',
  validateSearch: validateNewPatternSearch,
  component: lazyRouteComponent(accompanimentScreens, 'NewPatternPage'),
})
const patternRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/patterns/$patternRef',
  notFoundComponent: notFoundIn('accompaniment'),
  beforeLoad: ({ params, context }) => {
    if (!inBook(params.patternRef, context.patterns)) throw notFound()
  },
  component: lazyRouteComponent(accompanimentScreens, 'PatternPage'),
})
const editPatternRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/practice/accompaniment/patterns/$patternRef/edit',
  notFoundComponent: notFoundIn('accompaniment'),
  beforeLoad: ({ params, context }) => {
    if (!isOwnPatternId(params.patternRef) || !inBook(params.patternRef, context.patterns)) {
      throw notFound()
    }
  },
  component: lazyRouteComponent(accompanimentScreens, 'EditPatternPage'),
})
async function findLesson(context: RouterContext, lessonId: string): Promise<void> {
  const { isDeviceLessonId, selectDeviceLesson, lessonById, lessonPlace } = await learnScreens()
  if (isDeviceLessonId(lessonId)) {
    if (!selectDeviceLesson(lessonId)(context.learnerCourses.getState())) throw notFound()
    return
  }
  if (!lessonById(lessonId) || !lessonPlace(lessonId)) throw notFound()
  await ensureContent(context.content, 'lesson', lessonId)
}

async function findCourse(context: RouterContext, courseId: string): Promise<void> {
  const { isDeviceCourseId, selectDeviceCourse, courseById } = await learnScreens()
  const there = isDeviceCourseId(courseId)
    ? selectDeviceCourse(courseId)(context.learnerCourses.getState()) !== undefined
    : courseById(courseId) !== undefined
  if (!there) throw notFound()
}

const lessonRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/lessons/$lessonId',
  notFoundComponent: notFoundIn('learn'),
  ...lessonSearch,
  beforeLoad: ({ params, context }) => findLesson(context, params.lessonId),
  component: lazyRouteComponent(learnScreens, 'LessonPage'),
})
const courseRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: ({ params, context }) => findCourse(context, params.courseId),
  component: lazyRouteComponent(learnScreens, 'CoursePage'),
})
const courseLessonRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/courses/$courseId/$lessonId',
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
  beforeLoad: async ({ params, context }) => {
    const { isDeviceCourseId } = await learnScreens()
    if (isDeviceCourseId(params.courseId)) await findCourse(context, params.courseId)
  },
  component: lazyRouteComponent(lessonEditorScreens, 'CourseEditorPage'),
})
const lessonEditRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/lessons/$lessonId/edit',
  notFoundComponent: notFoundIn('learn'),
  beforeLoad: async ({ params, context }) => {
    const { isDeviceLessonId } = await learnScreens()
    if (isDeviceLessonId(params.lessonId)) await findLesson(context, params.lessonId)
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
const restorePiece = restoreView(readPlayerSearch, PLAYER_KEPT)
const restoreWalk = restoreView(readWalkSearch, WALK_KEPT)
const restoreExercise = restoreView(readExerciseSearch, EXERCISE_KEPT)
const playerRoute = createRoute({
  getParentRoute: () => fullScreenRoute,
  path: '/play/$pieceId',
  notFoundComponent: notFoundIn('songs'),
  ...playerSearch,
  staticData: { remembered: true },
  beforeLoad: async (context) => {
    const { pieceIn } = await playerScreens()
    if (!pieceIn(context.context.pieces.getState(), context.params.pieceId)) throw notFound()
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
  staticData: { remembered: true },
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
  component: lazyRouteComponent(playerScreens, 'ChromaticPlayerPage'),
})

const jamRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/jam',
  ...jamSearch,
  ...remembered(readJamSearch, JAM_KEPT),
  component: lazyRouteComponent(playerScreens, 'JamPlayerPage'),
})

const progressionPlayerRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/progression',
  ...progressionPlayerSearch,
  ...remembered(readProgressionPlayerSearch, PROGRESSION_KEPT),
  component: lazyRouteComponent(playerScreens, 'ProgressionPlayerPage'),
})

const exerciseRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/play/exercise/$exerciseId',
  notFoundComponent: notFoundIn('exercises'),
  ...exerciseSearch,
  staticData: { remembered: true },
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
  notFoundComponent: notFoundIn('songs'),
  ...editSearch,
  beforeLoad: async ({ params, context }) => {
    const { editableIn } = await playerScreens()
    if (!editableIn(context.pieces.getState(), params.pieceId)) return
    await ensureContent(context.content, 'piece', params.pieceId)
  },
  component: lazyRouteComponent(playerScreens, 'ScoreEditorPage'),
})

const takeRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: '/edit/$pieceId/takes/$takeId',
  notFoundComponent: TakeNotFound,
  beforeLoad: async ({ params, context }) => {
    const { editableIn, takeIn } = await playerScreens()
    if (!editableIn(context.pieces.getState(), params.pieceId)) {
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
    yoursRoute,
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
    signInRoute,
    signUpRoute,
    forgotPasswordRoute,
    newPasswordRoute,
    authCallbackRoute,
    searchRoute,
    songsRoute,
    sharedSongRoute,
    groupsRoute,
    joinGroupRoute,
    groupRoute,
    sharedFolderRoute,
    publicSongRoute,
    pieceRoute,
    folderRoute,
    allSongsRoute,
    archiveRoute,
    trashRoute,
    folderArchivedRoute,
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
  pieces,
  takes,
  library,
  practiceLibrary,
  learnerCourses,
  content,
}: RouterContext & { history?: RouterHistory }) {
  const router = createRouter({
    routeTree,
    history,
    context: { views, patterns, pieces, takes, library, practiceLibrary, learnerCourses, content },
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
    }, WARM_AFTER_MS)
  })
  return router
}

const WARM_AFTER_MS = 1500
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
    fullScreen?: true
    edgeToEdge?: true
    remembered?: true | readonly string[]
  }
}
