import { RouterProvider } from '@tanstack/react-router'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { Analytics } from '@vercel/analytics/react'
import { ChordSheetsStoreProvider } from '@/entities/chord-sheet'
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
import { TakesStoreProvider } from '@/entities/take'
import { VoicingsStoreProvider } from '@/entities/voicing-library'
import type { AdminPort, FeaturesPort } from '@/shared/api/admin'
import type { AuthGateway } from '@/shared/api/auth'
import type { ContentEditingPort } from '@/shared/api/content-editing'
import type { ContentSourcesPort } from '@/shared/api/content-sources'
import type { ChordSharePort } from '@/shared/api/chord-share'
import type { GroupsPort } from '@/shared/api/groups'
import type { ProfilePort } from '@/shared/api/profile'
import { ChordShareProvider } from '@/shared/lib/chord-share'
import { GroupsProvider } from '@/shared/lib/groups'
import type { PublicLibrary } from '@/shared/api/public-library'
import { AccountProvider, ProfileProvider } from '@/shared/lib/account'
import { AdminProvider } from '@/shared/lib/admin'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { ContentSourcesProvider } from '@/shared/lib/content-sources'
import { ErrorReportsProvider, type ErrorReports } from '@/shared/lib/error-reports'
import { FeaturesProvider } from '@/shared/lib/features'
import { PublicLibraryProvider } from '@/shared/lib/public-library'
import { type Services, ServicesProvider } from '@/shared/lib/services'
import type { SyncRunner } from '@/shared/lib/sync'
import { ShortcutsProvider } from '@/shared/lib/shortcuts'
import { Confirmer, Toaster } from '@/shared/ui'
import { AudioRoom } from './providers/AudioRoom'
import { AudioUnlock } from './providers/AudioUnlock'
import { ErrorListener } from './providers/ErrorListener'
import { LocaleSync } from './providers/LocaleSync'
import { MidiReconnect } from './providers/MidiReconnect'
import { MidiSync } from './providers/MidiSync'
import { NoteNames } from './providers/NoteNames'
import { ThemeProvider } from './providers/ThemeProvider'
import type { Repositories, Stores } from './composition-root'
import type { AppRouter } from './router'

export function App({
  stores,
  repositories,
  services,
  auth,
  sync,
  publicLibrary,
  profile,
  groups,
  chordShare,
  admin,
  features,
  contentEditing,
  contentSources,
  errors,
  router,
}: {
  stores: Stores
  repositories: Repositories
  services: Services
  auth: AuthGateway
  sync: SyncRunner
  publicLibrary: PublicLibrary
  profile: ProfilePort
  groups: GroupsPort
  chordShare: ChordSharePort
  admin: AdminPort
  features: FeaturesPort
  contentEditing: ContentEditingPort
  contentSources: ContentSourcesPort
  errors: ErrorReports
  router: AppRouter
}) {
  return (
    <ErrorReportsProvider reports={errors}>
      <Analytics />
      <ErrorListener />
      <AccountProvider auth={auth} sync={sync}>
        <ProfileProvider port={profile}>
          <GroupsProvider groups={groups}>
            <ChordShareProvider share={chordShare}>
              <PublicLibraryProvider library={publicLibrary}>
                <AdminProvider admin={admin}>
                  <FeaturesProvider features={features}>
                    <ContentEditingProvider editing={contentEditing}>
                      <ContentSourcesProvider sources={contentSources}>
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
                                                <LibraryStoreProvider store={stores.library}>
                                                  <DiagramInversionsStoreProvider
                                                    store={stores.diagramInversions}
                                                  >
                                                    <ChordSheetsStoreProvider
                                                      store={stores.chordSheets}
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
                                                                    <Confirmer />
                                                                    <SpeedInsights />
                                                                  </ShortcutsProvider>
                                                                </NoteNames>
                                                              </ThemeProvider>
                                                            </ServicesProvider>
                                                          </CollectionsProvider>
                                                        </VoicingsStoreProvider>
                                                      </NotificationsStoreProvider>
                                                    </ChordSheetsStoreProvider>
                                                  </DiagramInversionsStoreProvider>
                                                </LibraryStoreProvider>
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
