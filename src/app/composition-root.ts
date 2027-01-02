import type { LocalText } from '@piano/ui/lib'
import {
  createDiagramInversionsStore,
  DIAGRAM_INVERSIONS_STORAGE_KEY,
  DIAGRAM_INVERSIONS_VERSION,
  type DiagramInversionsStore,
  DIAGRAM_INVERSIONS_STEPS,
} from '@/entities/diagram-inversion'
import {
  catalogCollectionSource,
  catalogSongCollections,
  composeCollections,
  createLibraryStore,
  LIBRARY_STORAGE_KEY,
  LIBRARY_VERSION,
  type Collection,
  type CollectionKind,
  type CollectionRepositories,
  type LibraryStore,
  LIBRARY_STEPS,
  putAwayKept,
} from '@/entities/library'
import { exerciseShelves, exercisesIn, groupsOnShelf } from '@/entities/exercise'
import {
  createNotificationsStore,
  NOTIFICATIONS_STORAGE_KEY,
  NOTIFICATIONS_VERSION,
  type NotificationsStore,
} from '@/entities/notification'
import {
  catalogPatternSource,
  composePatterns,
  createPersonalPatternsStore,
  patternShelves,
  personalPatternSource,
  PATTERNS_STORAGE_KEY,
  PATTERNS_VERSION,
  type Patterns,
  type PersonalPatternsStore,
  PERSONAL_PATTERNS_STEPS,
} from '@/entities/pattern'
import {
  catalogCourseSource,
  composeCourses,
  createPersonalStore,
  personalCourseSource,
  personalLessonSource,
  bothLessonsKept,
  PERSONAL_STORAGE_KEY,
  PERSONAL_VERSION,
  type Courses,
  type PersonalStore,
  PERSONAL_STEPS,
} from '@/entities/course'
import { catalogLessonSource, composeLessons, type Lessons } from '@/entities/lesson'
import {
  catalogProgressionItems,
  catalogProgressionSource,
  composeProgressions,
  progressionStyles,
  type Progressions,
} from '@/entities/progression-library'
import {
  createVoicingsStore,
  VOICINGS_STORAGE_KEY,
  VOICINGS_VERSION,
  voicingCollectionSource,
  type VoicingsStore,
  VOICINGS_STEPS,
} from '@/entities/voicing-library'
import {
  createPracticeLibraryStore,
  practiceCollectionSource,
  PRACTICE_LIBRARY_STORAGE_KEY,
  PRACTICE_LIBRARY_VERSION,
  type PracticeLibraryStore,
  personalProgressionSource,
  PRACTICE_LIBRARY_STEPS,
} from '@/entities/practice-library'
import {
  bothKept,
  catalogSongSource,
  composeSongs,
  createHistoryStore,
  createPiecesStore,
  HISTORY_STORAGE_KEY,
  keepCatalogVersionsOnMusic,
  personalSongSource,
  PIECES_STORAGE_KEY,
  PIECES_VERSION,
  cloudChordSheetsTakenIn,
  type HistoryStore,
  type PiecesStore,
  type Songs,
  PIECES_STEPS,
  SONG_FACTS,
} from '@/entities/piece'
import {
  createProgressStore,
  PROGRESS_STORAGE_KEY,
  PROGRESS_VERSION,
  progressTogether,
  type ProgressStore,
  PROGRESS_STEPS,
} from '@/entities/progress'
import {
  createRecordingsStore,
  RECORDINGS_STORAGE_KEY,
  type RecordingsStore,
} from '@/entities/recording'
import {
  createSettingsStore,
  SETTINGS_STORAGE_KEY,
  SETTINGS_VERSION,
  type SettingsStore,
  SETTINGS_STEPS,
} from '@/entities/settings'
import {
  createTakesStore,
  TAKES_STORAGE_KEY,
  TAKES_VERSION,
  type TakesStore,
  TAKES_STEPS,
} from '@/entities/take'
import {
  createViewsStore,
  VIEWS_STORAGE_KEY,
  VIEWS_VERSION,
  type ViewsStore,
  VIEWS_STEPS,
} from '@/entities/views'
import {
  createSupabaseAdmin,
  createSupabaseFeatures,
  type AdminPort,
  type FeaturesPort,
} from '@/shared/api/admin'
import { createSupabaseContentEditing, type ContentEditingPort } from '@/shared/api/content-editing'
import { createSupabaseContentSources, type ContentSourcesPort } from '@/shared/api/content-sources'
import { netResult } from '@/shared/api/network'
import { createWebAudioOutput } from '@/shared/api/audio'
import { i18n } from '@/shared/i18n'
import { say } from '@piano/ui'
import { createSupabaseAuth, savedAccount, type AuthGateway } from '@/shared/api/auth'
import {
  createBrowserContentCache,
  createSupabaseContentRemote,
  filesContent,
  type ContentCache,
  type ContentPort,
  type ContentRemote,
  perContentRevision,
} from '@/shared/api/content'
import { patternItemId, songCollectionSource } from '@/features/manage-items'
import { createWebArranger, createWebMidi, hasWebMidi } from '@/shared/api/midi'
import { lazyBackend, sessionKey, type Backend } from '@/shared/api/supabase'
import { createSupabaseGroups, type GroupsPort } from '@/shared/api/groups'
import { createSupabaseChordShare, type ChordSharePort } from '@/shared/api/chord-share'
import { createSupabaseProfile, type ProfilePort } from '@/shared/api/profile'
import { createSupabasePublicLibrary, type PublicLibrary } from '@/shared/api/public-library'
import type { CloudSync } from '@/shared/api/sync'
import { safeLocalStorage, type SavingOptions } from '@/shared/lib'
import {
  createSyncRunner,
  inOneTab,
  type MergedSides,
  type SyncedSave,
  type SyncRunner,
  type TakenSyncSave,
} from '@/shared/lib/sync'
import type { Services } from '@/shared/lib/services'

export function createServices(): Services {
  return {
    audio: createWebAudioOutput({ onStuck: () => say(i18n.t('common:soundStuck')) }),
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
  readonly recordings: RecordingsStore
  readonly moments: HistoryStore
  readonly views: ViewsStore
  readonly library: LibraryStore
  readonly diagramInversions: DiagramInversionsStore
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
  const pieces = createPiecesStore(saving)
  keepCatalogVersionsOnMusic(pieces)
  return {
    settings: createSettingsStore({ ...saving, ...device }),
    progress: createProgressStore(saving),
    personalPatterns: createPersonalPatternsStore(saving),
    pieces,
    takes: createTakesStore(saving),
    recordings: createRecordingsStore(saving),
    moments: createHistoryStore(saving),
    views: createViewsStore(saving),
    library: createLibraryStore(saving),
    diagramInversions: createDiagramInversionsStore(saving),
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
  readonly collections: CollectionRepositories
}

interface CatalogGroup {
  readonly id: string
  readonly name: LocalText
  readonly items: readonly string[]
}

const catalogGroups = <K extends CollectionKind>(kind: K, read: () => readonly CatalogGroup[]) =>
  catalogCollectionSource(
    perContentRevision((): readonly Collection<K>[] =>
      read().map(({ id, name, items }) => ({ id, kind, name, parent: null, items })),
    ),
  )

const exerciseGroups = (): readonly CatalogGroup[] =>
  exerciseShelves().flatMap((shelf) =>
    groupsOnShelf(shelf.key).map((group) => ({
      id: group.key,
      name: group.name,
      items: exercisesIn(group.key).map((exercise) => exercise.id),
    })),
  )

const patternGroups = (): readonly CatalogGroup[] =>
  patternShelves().map((shelf) => ({
    id: shelf.id,
    name: shelf.name,
    items: shelf.patterns.map(patternItemId),
  }))

const progressionGroups = (): readonly CatalogGroup[] =>
  progressionStyles().map((style) => ({
    id: style.key,
    name: style.name,
    items: catalogProgressionItems()
      .filter((progression) => progression.style === style.key)
      .map((progression) => progression.id),
  }))

function createCollections(stores: Stores, songs: Songs): CollectionRepositories {
  return {
    songs: composeCollections([
      catalogCollectionSource(catalogSongCollections),
      songCollectionSource(stores.library, songs),
    ]),
    exercises: composeCollections([
      catalogGroups('exercises', exerciseGroups),
      practiceCollectionSource(stores.practiceLibrary, 'exercises'),
    ]),
    accompaniment: composeCollections([
      catalogGroups('accompaniment', patternGroups),
      practiceCollectionSource(stores.practiceLibrary, 'accompaniment'),
    ]),
    progressions: composeCollections([
      catalogGroups('progressions', progressionGroups),
      practiceCollectionSource(stores.practiceLibrary, 'progressions'),
    ]),
    voicings: composeCollections([voicingCollectionSource(stores.voicings)]),
  }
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
  const collections = createCollections(stores, songs)
  return { lessons, courses, patterns, progressions, songs, collections }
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

function keepBothLessons(sides: MergedSides) {
  const { data, kept } = bothLessonsKept(sides, i18n.t('common:otherDevice.version'))
  if (kept > 0) say(i18n.t('common:otherDevice.lesson', { count: kept }))
  return data
}

function keepBothEdits(sides: MergedSides) {
  const { data, kept } = bothKept(sides, i18n.t('common:otherDevice.version'))
  if (kept > 0) say(i18n.t('common:otherDevice.kept', { count: kept }))
  return data
}

const SYNCED_SAVES: readonly SyncedSave[] = [
  {
    table: 'pieces',
    key: PIECES_STORAGE_KEY,
    version: PIECES_VERSION,
    steps: PIECES_STEPS,
    joinedFields: ['annotations', 'comments', 'recordingOffsets'],
    apart: { songs: SONG_FACTS },
    keepBoth: keepBothEdits,
  },
  {
    table: 'patterns',
    key: PATTERNS_STORAGE_KEY,
    version: PATTERNS_VERSION,
    steps: PERSONAL_PATTERNS_STEPS,
    joinedFields: ['favourites', 'hidden'],
    apart: { patterns: ['name'] },
  },
  {
    table: 'takes',
    key: TAKES_STORAGE_KEY,
    version: TAKES_VERSION,
    steps: TAKES_STEPS,
    apart: { takes: ['name'] },
  },
  {
    table: 'practice_library',
    key: PRACTICE_LIBRARY_STORAGE_KEY,
    version: PRACTICE_LIBRARY_VERSION,
    steps: PRACTICE_LIBRARY_STEPS,
    joinedFields: ['favourites', 'recent', 'arrangements', 'collections'],
    apart: { progressions: ['name'] },
  },
  {
    table: 'personal_library',
    key: PERSONAL_STORAGE_KEY,
    version: PERSONAL_VERSION,
    steps: PERSONAL_STEPS,
    joinedFields: ['courses'],
    apart: { lessons: ['title'] },
    keepBoth: keepBothLessons,
  },
  {
    table: 'voicings',
    key: VOICINGS_STORAGE_KEY,
    version: VOICINGS_VERSION,
    steps: VOICINGS_STEPS,
    joinedFields: ['collections'],
    apart: { voicings: ['name', 'tags'] },
  },
  {
    table: 'library',
    key: LIBRARY_STORAGE_KEY,
    version: LIBRARY_VERSION,
    steps: LIBRARY_STEPS,
    joinedFields: [
      'collections',
      'placements',
      'playlistOrder',
      'home',
      'archive',
      'favourites',
      'songDetails',
    ],
    keepBoth: putAwayKept,
  },
  {
    table: 'progress',
    key: PROGRESS_STORAGE_KEY,
    version: PROGRESS_VERSION,
    steps: PROGRESS_STEPS,
    joinedFields: ['days'],
    keepBoth: progressTogether,
  },
  {
    table: 'settings',
    key: SETTINGS_STORAGE_KEY,
    version: SETTINGS_VERSION,
    steps: SETTINGS_STEPS,
  },
  { table: 'views', key: VIEWS_STORAGE_KEY, version: VIEWS_VERSION, steps: VIEWS_STEPS },
  {
    table: 'diagram_inversions',
    key: DIAGRAM_INVERSIONS_STORAGE_KEY,
    version: DIAGRAM_INVERSIONS_VERSION,
    steps: DIAGRAM_INVERSIONS_STEPS,
  },
  { table: 'notifications', key: NOTIFICATIONS_STORAGE_KEY, version: NOTIFICATIONS_VERSION },
]

const DEVICE_SAVES = [HISTORY_STORAGE_KEY, RECORDINGS_STORAGE_KEY]

const TAKEN_SAVES: readonly TakenSyncSave[] = [
  {
    table: 'chord_sheets',
    into: PIECES_STORAGE_KEY,
    take: (pieces, sheets) => cloudChordSheetsTakenIn(pieces, sheets, PIECES_VERSION),
  },
]

export function createSync(
  cloud: CloudSync,
  storage: Storage = safeLocalStorage(),
  tabs: EventTarget = window,
): SyncRunner {
  return createSyncRunner({
    cloud,
    saves: SYNCED_SAVES,
    taken: TAKEN_SAVES,
    deviceSaves: DEVICE_SAVES,
    storage,
    alone: inOneTab,
    announce: (key) =>
      tabs.dispatchEvent(new StorageEvent('storage', { key, newValue: storage.getItem(key) })),
  })
}

function createContentEditing(backend: Backend): ContentEditingPort {
  const editing = createSupabaseContentEditing(backend)
  const throughSources = () =>
    netResult(async () => {
      const { editingThroughSources } = await import('./text-publishing')
      return editingThroughSources(editing, createSupabaseContentSources(backend))
    })
  return {
    ...editing,
    async publish(...text) {
      const through = await throughSources()
      return through.ok ? through.value.publish(...text) : through
    },
    async restore(...text) {
      const through = await throughSources()
      return through.ok ? through.value.restore(...text) : through
    },
  }
}

export interface Ports {
  readonly auth: AuthGateway
  readonly publicLibrary: PublicLibrary
  readonly profile: ProfilePort
  readonly groups: GroupsPort
  readonly chordShare: ChordSharePort
  readonly admin: AdminPort
  readonly features: FeaturesPort
  readonly contentEditing: ContentEditingPort
  readonly contentSources: ContentSourcesPort
}

export const accountSavedHere = () =>
  savedAccount(() => window.localStorage.getItem(sessionKey(import.meta.env.VITE_SUPABASE_URL)))

export const createPorts = (backend: Backend): Ports => ({
  auth: createSupabaseAuth(backend, { saved: accountSavedHere }),
  publicLibrary: createSupabasePublicLibrary(backend),
  profile: createSupabaseProfile(backend),
  groups: createSupabaseGroups(backend),
  chordShare: createSupabaseChordShare(backend),
  admin: createSupabaseAdmin(backend),
  features: createSupabaseFeatures(backend),
  contentEditing: createContentEditing(backend),
  contentSources: createSupabaseContentSources(backend),
})
