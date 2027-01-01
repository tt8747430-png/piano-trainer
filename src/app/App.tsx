import { RouterProvider } from '@tanstack/react-router'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { Analytics } from '@vercel/analytics/react'
import { DiagramInversionsStoreProvider } from '@/entities/diagram-inversion'
import { CollectionsProvider, LibraryStoreProvider } from '@/entities/library'
import { NotificationsStoreProvider } from '@/entities/notification'
import { CoursesProvider } from '@/entities/course'
import { LessonsProvider } from '@/entities/lesson'
import { PatternsProvider, PatternsStateProvider } from '@/entities/pattern'
import { ProgressionsProvider } from '@/entities/progression-library'
import { PracticeLibraryStoreProvider } from '@/entities/practice-library'
import { HistoryStoreProvider, PiecesStoreProvider, SongsProvider } from '@/entities/piece'
import { ProgressStoreProvider } from '@/entities/progress'
import { SettingsStoreProvider } from '@/entities/settings'
import { RecordingsStoreProvider } from '@/entities/recording'
import { TakesStoreProvider } from '@/entities/take'
import { VoicingsStoreProvider } from '@/entities/voicing-library'
import { ChordShareProvider } from '@/shared/lib/chord-share'
import { GroupsProvider } from '@/shared/lib/groups'
import { AccountProvider, ProfileProvider } from '@/shared/lib/account'
import { AdminProvider } from '@/shared/lib/admin'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { ContentSourcesProvider } from '@/shared/lib/content-sources'
import { ErrorReportsProvider, type ErrorReports } from '@/shared/lib/error-reports'
import { FeaturesProvider } from '@/shared/lib/features'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import { type Services, ServicesProvider } from '@/shared/lib/services'
import type { SyncRunner } from '@/shared/lib/sync'
import { ShortcutsProvider } from '@piano/ui/lib'
import { AskHost, Toaster } from '@piano/ui'
import { AudioRoom } from './providers/AudioRoom'
import { AudioUnlock } from './providers/AudioUnlock'
import { ErrorListener } from './providers/ErrorListener'
import { LocaleSync } from './providers/LocaleSync'
import { MidiReconnect } from './providers/MidiReconnect'
import { MidiSync } from './providers/MidiSync'
import { NoteNames } from './providers/NoteNames'
import { ThemeProvider } from './providers/ThemeProvider'
import type { Ports, Repositories, Stores } from './composition-root'
import type { AppRouter } from './router'

export function App({
  stores,
  repositories,
  services,
  ports,
  sync,
  errors,
  router,
}: {
  stores: Stores
  repositories: Repositories
  services: Services
  ports: Ports
  sync: SyncRunner
  errors: ErrorReports
  router: AppRouter
}) {
  return (
    <ErrorReportsProvider reports={errors}>
      <Analytics />
      <ErrorListener />
      <AccountProvider auth={ports.auth} sync={sync}>
        <ProfileProvider port={ports.profile}>
          <GroupsProvider groups={ports.groups}>
            <ChordShareProvider share={ports.chordShare}>
              <PublicLibraryProvider library={ports.publicLibrary}>
                <AdminProvider admin={ports.admin}>
                  <FeaturesProvider features={ports.features}>
                    <ContentEditingProvider editing={ports.contentEditing}>
                      <ContentSourcesProvider sources={ports.contentSources}>
                        <SettingsStoreProvider store={stores.settings}>
                          <ProgressStoreProvider store={stores.progress}>
                            <PatternsStateProvider store={stores.personalPatterns}>
                              <PatternsProvider repository={repositories.patterns}>
                                <PracticeLibraryStoreProvider store={stores.practiceLibrary}>
                                  <ProgressionsProvider repository={repositories.progressions}>
                                    <LessonsProvider repository={repositories.lessons}>
                                      <CoursesProvider repository={repositories.courses}>
                                        <PiecesStoreProvider store={stores.pieces}>
                                          <SongsProvider repository={repositories.songs}>
                                            <HistoryStoreProvider store={stores.moments}>
                                              <TakesStoreProvider store={stores.takes}>
                                                <RecordingsStoreProvider store={stores.recordings}>
                                                  <LibraryStoreProvider store={stores.library}>
                                                    <DiagramInversionsStoreProvider
                                                      store={stores.diagramInversions}
                                                    >
                                                      <NotificationsStoreProvider
                                                        store={stores.notifications}
                                                      >
                                                        <VoicingsStoreProvider
                                                          store={stores.voicings}
                                                        >
                                                          <CollectionsProvider
                                                            repositories={repositories.collections}
                                                          >
                                                            <ServicesProvider services={services}>
                                                              <LocaleSync />
                                                              <AudioUnlock />
                                                              <AudioRoom />
                                                              <MidiReconnect />
                                                              <MidiSync />
                                                              <ThemeProvider>
                                                                <NoteNames>
                                                                  <ShortcutsProvider>
                                                                    <RouterProvider
                                                                      router={router}
                                                                    />
                                                                    <Toaster />
                                                                    <AskHost />
                                                                    <SpeedInsights />
                                                                  </ShortcutsProvider>
                                                                </NoteNames>
                                                              </ThemeProvider>
                                                            </ServicesProvider>
                                                          </CollectionsProvider>
                                                        </VoicingsStoreProvider>
                                                      </NotificationsStoreProvider>
                                                    </DiagramInversionsStoreProvider>
                                                  </LibraryStoreProvider>
                                                </RecordingsStoreProvider>
                                              </TakesStoreProvider>
                                            </HistoryStoreProvider>
                                          </SongsProvider>
                                        </PiecesStoreProvider>
                                      </CoursesProvider>
                                    </LessonsProvider>
                                  </ProgressionsProvider>
                                </PracticeLibraryStoreProvider>
                              </PatternsProvider>
                            </PatternsStateProvider>
                          </ProgressStoreProvider>
                        </SettingsStoreProvider>
                      </ContentSourcesProvider>
                    </ContentEditingProvider>
                  </FeaturesProvider>
                </AdminProvider>
              </PublicLibraryProvider>
            </ChordShareProvider>
          </GroupsProvider>
        </ProfileProvider>
      </AccountProvider>
    </ErrorReportsProvider>
  )
}
