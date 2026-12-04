import { createMemoryHistory } from '@tanstack/react-router'
import { render } from '@testing-library/react'
import type { Locale } from '@/shared/i18n'
import {
  createFakeAdmin,
  createFakeFeatures,
  type AdminPort,
  type FeaturesPort,
} from '@/shared/api/admin'
import { createFakeAudio } from '@/shared/api/audio'
import { createFakeMidi, createFakeArranger } from '@/shared/api/midi'
import { createFakeAuth, type AuthGateway } from '@/shared/api/auth'
import { filesContent, type ContentPort } from '@/shared/api/content'
import { createFakeContentEditing, type ContentEditingPort } from '@/shared/api/content-editing'
import { createFakeErrorReporter, type ErrorReporter } from '@/shared/api/errors'
import { createFakeChordShare } from '@/shared/api/chord-share'
import { createFakeGroups, type GroupsPort } from '@/shared/api/groups'
import { createFakeProfile, type ProfilePort } from '@/shared/api/profile'
import { createFakePublicLibrary, type PublicLibrary } from '@/shared/api/public-library'
import { createFakeCloud } from '@/shared/api/sync'
import { createMemoryStorage } from '@/shared/lib'
import { heardUntil, untilTestEnds } from '@/shared/test/listeners'
import { loadScoreView } from '@/shared/ui'
import { App } from '../App'
import { createStores, createSync } from '../composition-root'
import { createAppRouter } from '../router'

export async function renderApp(
  path: string,
  {
    locale = 'en',
    storage = createMemoryStorage(),
    webMidi = true,
    content = filesContent(),
    auth = createFakeAuth(),
    cloud = createFakeCloud(),
    publicLibrary = createFakePublicLibrary(),
    profile = createFakeProfile(),
    groups = createFakeGroups(),
    admin = createFakeAdmin(),
    features = createFakeFeatures(),
    contentEditing = createFakeContentEditing(),
    errors = createFakeErrorReporter(),
  }: {
    locale?: Locale
    storage?: Storage
    webMidi?: boolean
    content?: ContentPort
    auth?: AuthGateway
    cloud?: ReturnType<typeof createFakeCloud>
    publicLibrary?: PublicLibrary
    profile?: ProfilePort
    groups?: GroupsPort
    admin?: AdminPort
    features?: FeaturesPort
    contentEditing?: ContentEditingPort
    errors?: ErrorReporter
  } = {},
) {
  const testOver = untilTestEnds()
  const sync = createSync(cloud, storage)
  const stores = createStores(
    { storage: sync.storage, signal: testOver },
    { languages: [locale], finePointer: false },
  )
  const router = heardUntil(testOver, () =>
    createAppRouter({
      ...stores,
      content,
      history: createMemoryHistory({ initialEntries: [path] }),
    }),
  )
  await Promise.all(Object.values(router.routesById).map((route) => router.loadRouteChunk(route)))
  await loadScoreView()
  const audio = createFakeAudio()
  const midi = createFakeMidi()
  const view = render(
    <App
      stores={stores}
      services={{ audio, arranger: createFakeArranger(), midi: webMidi ? midi : null }}
      auth={auth}
      sync={sync}
      publicLibrary={publicLibrary}
      profile={profile}
      groups={groups}
      chordShare={createFakeChordShare()}
      admin={admin}
      features={features}
      contentEditing={contentEditing}
      errors={errors}
      router={router}
    />,
  )
  return {
    ...view,
    router,
    settingsStore: stores.settings,
    progressStore: stores.progress,
    patternsStore: stores.patterns,
    piecesStore: stores.pieces,
    takesStore: stores.takes,
    viewsStore: stores.views,
    libraryStore: stores.library,
    diagramInversionsStore: stores.diagramInversions,
    chordSheetsStore: stores.chordSheets,
    notificationsStore: stores.notifications,
    practiceLibraryStore: stores.practiceLibrary,
    ownLessonsStore: stores.ownLessons,
    audio,
    midi,
    auth,
    cloud,
    sync,
  }
}
