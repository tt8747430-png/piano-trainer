import {
  CHORD_SHEETS_STORAGE_KEY,
  createChordSheetsStore,
  type ChordSheetsStore,
} from '@/entities/chord-sheet'
import {
  createDiagramInversionsStore,
  DIAGRAM_INVERSIONS_STORAGE_KEY,
  type DiagramInversionsStore,
} from '@/entities/diagram-inversion'
import { createLibraryStore, LIBRARY_STORAGE_KEY, type LibraryStore } from '@/entities/library'
import {
  createNotificationsStore,
  NOTIFICATIONS_STORAGE_KEY,
  type NotificationsStore,
} from '@/entities/notification'
import {
  catalogPatternSource,
  composePatterns,
  createPersonalPatternsStore,
  personalPatternSource,
  PATTERNS_STORAGE_KEY,
  type Patterns,
  type PersonalPatternsStore,
} from '@/entities/pattern'
import {
  catalogCourseSource,
  composeCourses,
  createPersonalStore,
  personalCourseSource,
  personalLessonSource,
  PERSONAL_STORAGE_KEY,
  type Courses,
  type PersonalStore,
} from '@/entities/course'
import { catalogLessonSource, composeLessons, type Lessons } from '@/entities/lesson'
import {
  catalogProgressionSource,
  composeProgressions,
  personalProgressionSource,
  type Progressions,
} from '@/entities/progression-library'
import { createVoicingsStore, type VoicingsStore } from '@/entities/voicing-library'
import {
  createPracticeLibraryStore,
  PRACTICE_LIBRARY_STORAGE_KEY,
  type PracticeLibraryStore,
} from '@/entities/practice-library'
import {
  catalogSongSource,
  composeSongs,
  createHistoryStore,
  createPiecesStore,
  personalSongSource,
  PIECES_STORAGE_KEY,
  type HistoryStore,
  type PiecesStore,
  type Songs,
} from '@/entities/piece'
import { createProgressStore, PROGRESS_STORAGE_KEY, type ProgressStore } from '@/entities/progress'
import { createSettingsStore, SETTINGS_STORAGE_KEY, type SettingsStore } from '@/entities/settings'
import { createTakesStore, TAKES_STORAGE_KEY, type TakesStore } from '@/entities/take'
import { createViewsStore, VIEWS_STORAGE_KEY, type ViewsStore } from '@/entities/views'
import {
  createSupabaseAdmin,
  createSupabaseFeatures,
  type AdminPort,
  type FeaturesPort,
} from '@/shared/api/admin'
import { createSupabaseContentEditing, type ContentEditingPort } from '@/shared/api/content-editing'
import { createSupabaseContentSources, type ContentSourcesPort } from '@/shared/api/content-sources'
import { createSupabaseErrorReporter, type ErrorReporter } from '@/shared/api/errors'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createSupabaseAuth, type AuthGateway } from '@/shared/api/auth'
import {
  createBrowserContentCache,
  createSupabaseContentRemote,
  filesContent,
  type ContentCache,
  type ContentPort,
  type ContentRemote,
} from '@/shared/api/content'
import { createWebArranger, createWebMidi, hasWebMidi } from '@/shared/api/midi'
import { lazyBackend, type Backend } from '@/shared/api/supabase'
import { createSupabaseGroups, type GroupsPort } from '@/shared/api/groups'
import { createSupabaseChordShare, type ChordSharePort } from '@/shared/api/chord-share'
import { createSupabaseProfile, type ProfilePort } from '@/shared/api/profile'
import { createSupabasePublicLibrary, type PublicLibrary } from '@/shared/api/public-library'
import { EXPLORE_SAMPLES } from '@/shared/config'
import { createSamplePublicLibrary } from './explore-samples'
import { createSupabaseCloud, type CloudSync } from '@/shared/api/sync'
import { safeLocalStorage, type SavingOptions } from '@/shared/lib'
import { createSyncRunner, type SyncedSave, type SyncRunner } from '@/shared/lib/sync'
import type { Services } from '@/shared/lib/services'

export function createServices(): Services {
  return {
    audio: createWebAudioOutput(),
    midi: hasWebMidi() ? createWebMidi() : null,
    arranger: createWebArranger(),
  }
}

export interface Stores {
  readonly settings: SettingsStore
  readonly progress: ProgressStore
  readonly personalPatterns: PersonalPatternsStore
  readonly pieces: PiecesStore
  readonly takes: TakesStore
  readonly moments: HistoryStore
  readonly views: ViewsStore
  readonly library: LibraryStore
  readonly diagramInversions: DiagramInversionsStore
  readonly chordSheets: ChordSheetsStore
  readonly notifications: NotificationsStore
  readonly practiceLibrary: PracticeLibraryStore
  readonly personal: PersonalStore
  readonly voicings: VoicingsStore
}

export function createStores(
  saving: SavingOptions = {},
  device: { languages?: readonly string[]; finePointer?: boolean } = {},
  report: (thrown: unknown, path: string) => void = () => undefined,
): Stores {
  return {
    settings: createSettingsStore({ ...saving, ...device }),
    progress: createProgressStore(saving),
    personalPatterns: createPersonalPatternsStore(saving),
    pieces: createPiecesStore(saving),
    takes: createTakesStore(saving),
    moments: createHistoryStore(saving),
    views: createViewsStore(saving),
    library: createLibraryStore(saving),
    diagramInversions: createDiagramInversionsStore(saving),
    chordSheets: createChordSheetsStore(saving),
    notifications: createNotificationsStore(saving),
    practiceLibrary: createPracticeLibraryStore(saving),
    personal: createPersonalStore(saving, report),
    voicings: createVoicingsStore(saving),
  }
}

export const createContent = (): ContentPort => filesContent()

export interface Repositories {
  readonly lessons: Lessons
  readonly courses: Courses
  readonly patterns: Patterns
  readonly progressions: Progressions
  readonly songs: Songs
}

export function createRepositories(stores: Stores, content: ContentPort): Repositories {
  const lessons = composeLessons([
    catalogLessonSource(content),
    personalLessonSource(stores.personal),
  ])
  const courses = composeCourses([
    catalogCourseSource,
    personalCourseSource(stores.personal, lessons),
  ])
  const patterns = composePatterns([
    catalogPatternSource,
    personalPatternSource(stores.personalPatterns),
  ])
  const progressions = composeProgressions([
    catalogProgressionSource,
    personalProgressionSource(stores.practiceLibrary),
  ])
  const songs = composeSongs([catalogSongSource, personalSongSource(stores.pieces)])
  return { lessons, courses, patterns, progressions, songs }
}

export const createContentUpdates = (
  backend: Backend,
): { readonly cache: ContentCache; readonly remote: ContentRemote } => ({
  cache: createBrowserContentCache(),
  remote: createSupabaseContentRemote(backend),
})

export const createBackend = (after: Promise<void>): Backend =>
  lazyBackend(
    import.meta.env.VITE_SUPABASE_URL,
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
    after,
  )

export const createAuth = (backend: Backend): AuthGateway => createSupabaseAuth(backend)

const SYNCED_SAVES: readonly SyncedSave[] = [
  { table: 'settings', key: SETTINGS_STORAGE_KEY },
  { table: 'progress', key: PROGRESS_STORAGE_KEY },
  { table: 'pieces', key: PIECES_STORAGE_KEY },
  { table: 'patterns', key: PATTERNS_STORAGE_KEY },
  { table: 'takes', key: TAKES_STORAGE_KEY },
  { table: 'library', key: LIBRARY_STORAGE_KEY },
  { table: 'views', key: VIEWS_STORAGE_KEY },
  { table: 'diagram_inversions', key: DIAGRAM_INVERSIONS_STORAGE_KEY },
  { table: 'chord_sheets', key: CHORD_SHEETS_STORAGE_KEY },
  { table: 'notifications', key: NOTIFICATIONS_STORAGE_KEY },
  { table: 'practice_library', key: PRACTICE_LIBRARY_STORAGE_KEY },
  { table: 'personal_library', key: PERSONAL_STORAGE_KEY },
]

export function createSync(
  cloud: CloudSync,
  storage: Storage = safeLocalStorage(),
  tabs: EventTarget = window,
): SyncRunner {
  return createSyncRunner({
    cloud,
    saves: SYNCED_SAVES,
    storage,
    announce: (key) =>
      tabs.dispatchEvent(new StorageEvent('storage', { key, newValue: storage.getItem(key) })),
  })
}

export const createCloud = (backend: Backend): CloudSync => createSupabaseCloud(backend)

export const createPublicLibrary = (backend: Backend): PublicLibrary =>
  EXPLORE_SAMPLES ? createSamplePublicLibrary() : createSupabasePublicLibrary(backend)

export const createProfile = (backend: Backend): ProfilePort => createSupabaseProfile(backend)
export const createGroups = (backend: Backend): GroupsPort => createSupabaseGroups(backend)

export const createChordShare = (backend: Backend): ChordSharePort =>
  createSupabaseChordShare(backend)

export const createAdmin = (backend: Backend): AdminPort => createSupabaseAdmin(backend)

export const createContentEditing = (backend: Backend): ContentEditingPort =>
  createSupabaseContentEditing(backend)

export const createContentSources = (backend: Backend): ContentSourcesPort =>
  createSupabaseContentSources(backend)

export const createErrorReporter = (backend: Backend): ErrorReporter =>
  createSupabaseErrorReporter(backend)

export const createFeatures = (backend: Backend): FeaturesPort => createSupabaseFeatures(backend)
