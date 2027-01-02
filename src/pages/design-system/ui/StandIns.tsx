import { useState, type ReactNode } from 'react'
import {
  catalogCourseSource,
  composeCourses,
  CoursesProvider,
  createPersonalStore,
  personalCourseSource,
  personalLessonSource,
} from '@/entities/course'
import { catalogLessonSource, composeLessons, LessonsProvider } from '@/entities/lesson'
import {
  CollectionsProvider,
  composeCollections,
  createLibraryStore,
  catalogCollectionSource,
  catalogSongCollections,
  LibraryStoreProvider,
} from '@/entities/library'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  personalSongSource,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import {
  createPracticeLibraryStore,
  personalProgressionSource,
  practiceCollectionSource,
  PracticeLibraryStoreProvider,
} from '@/entities/practice-library'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import {
  catalogProgressionSource,
  composeProgressions,
  ProgressionsProvider,
} from '@/entities/progression-library'
import { createRecordingsStore, RecordingsStoreProvider } from '@/entities/recording'
import {
  createSettingsStore,
  SettingsStoreProvider,
  useSettingsStoreApi,
} from '@/entities/settings'
import {
  createVoicingsStore,
  voicingCollectionSource,
  VoicingsStoreProvider,
} from '@/entities/voicing-library'
import { songCollectionSource } from '@/features/manage-items'
import { filesContent } from '@/shared/api/content'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { GroupsProvider } from '@/shared/lib/groups'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import { heldStorage } from '../model/held-storage'
import { CONTENT_EDITING, GROUPS, PUBLIC_LIBRARY } from '../model/stand-in-ports'

function createStandIns() {
  const saving = { storage: heldStorage(), otherTabs: new EventTarget() }
  const library = createLibraryStore(saving)
  const pieces = createPiecesStore(saving)
  const practiceLibrary = createPracticeLibraryStore(saving)
  const voicings = createVoicingsStore(saving)
  const personal = createPersonalStore(saving)
  const lessons = composeLessons([
    catalogLessonSource(filesContent()),
    personalLessonSource(personal),
  ])
  const songs = composeSongs([catalogSongSource, personalSongSource(pieces)])
  return {
    library,
    pieces,
    practiceLibrary,
    voicings,
    songs,
    lessons,
    courses: composeCourses([catalogCourseSource, personalCourseSource(personal, lessons)]),
    settings: createSettingsStore(saving),
    progress: createProgressStore(saving),
    recordings: createRecordingsStore(saving),
    progressions: composeProgressions([
      catalogProgressionSource,
      personalProgressionSource(practiceLibrary),
    ]),
    collections: {
      songs: composeCollections([
        catalogCollectionSource(catalogSongCollections),
        songCollectionSource(library, songs),
      ]),
      exercises: composeCollections([practiceCollectionSource(practiceLibrary, 'exercises')]),
      accompaniment: composeCollections([
        practiceCollectionSource(practiceLibrary, 'accompaniment'),
      ]),
      progressions: composeCollections([practiceCollectionSource(practiceLibrary, 'progressions')]),
      voicings: composeCollections([voicingCollectionSource(voicings)]),
    },
  }
}

export function StandIns({ children }: { children: ReactNode }) {
  const own = useSettingsStoreApi()
  const [held] = useState(() => {
    const made = createStandIns()
    made.settings.setState(own.getState())
    return made
  })
  return (
    <ContentEditingProvider editing={CONTENT_EDITING}>
      <PublicLibraryProvider library={PUBLIC_LIBRARY}>
        <GroupsProvider groups={GROUPS}>
          <SettingsStoreProvider store={held.settings}>
            <ProgressStoreProvider store={held.progress}>
              <PracticeLibraryStoreProvider store={held.practiceLibrary}>
                <ProgressionsProvider repository={held.progressions}>
                  <PiecesStoreProvider store={held.pieces}>
                    <SongsProvider repository={held.songs}>
                      <RecordingsStoreProvider store={held.recordings}>
                        <LibraryStoreProvider store={held.library}>
                          <VoicingsStoreProvider store={held.voicings}>
                            <CollectionsProvider repositories={held.collections}>
                              <LessonsProvider repository={held.lessons}>
                                <CoursesProvider repository={held.courses}>
                                  {children}
                                </CoursesProvider>
                              </LessonsProvider>
                            </CollectionsProvider>
                          </VoicingsStoreProvider>
                        </LibraryStoreProvider>
                      </RecordingsStoreProvider>
                    </SongsProvider>
                  </PiecesStoreProvider>
                </ProgressionsProvider>
              </PracticeLibraryStoreProvider>
            </ProgressStoreProvider>
          </SettingsStoreProvider>
        </GroupsProvider>
      </PublicLibraryProvider>
    </ContentEditingProvider>
  )
}
