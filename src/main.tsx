import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { i18n, localeReady } from '@/shared/i18n'
import { selectErrorReports } from '@/entities/settings'
import { keptRecordingFiles, RECORDINGS_STORAGE_KEY } from '@/entities/recording'
import { sweepRecordingFiles } from '@/shared/api/audio'
import { lessonTextsReady } from '@/shared/api/content'
import { LOCAL_BUILD } from '@/shared/config'
import { createErrorReports } from '@/shared/lib/error-reports'
import { takeReadyPicturesFrom } from '@piano/ui/lib'
import { App } from './app/App'
import {
  createAdmin,
  createAuth,
  createBackend,
  createCloud,
  createContent,
  createRepositories,
  createContentEditing,
  createContentSources,
  createErrorReporter,
  createContentUpdates,
  createFeatures,
  createProfile,
  createGroups,
  createChordShare,
  createPublicLibrary,
  createServices,
  createStores,
  createSync,
} from './app/composition-root'
import { applyKeptContent, startContentUpdates } from './app/content/content-updates'
import { readyCover } from './app/content/ready-covers'
import { createAppRouter } from './app/router'
import './styles/index.css'

const rootElement = document.getElementById('piano-trainer')
if (!rootElement) throw new Error('index.html has no #piano-trainer element')

takeReadyPicturesFrom(readyCover)

const AFTER_FIRST_SCREEN_MS = 1000
let firstScreenShown = () => {}
const firstScreen = new Promise<void>((resolve) => {
  firstScreenShown = resolve
})
const backend = createBackend(firstScreen)
const early: (readonly [unknown, string])[] = []
let reportNow: (thrown: unknown, path: string) => void = (thrown, path) => {
  early.push([thrown, path])
}
const report = (thrown: unknown, path: string) => reportNow(thrown, path)
const contentUpdates = createContentUpdates(backend)
await applyKeptContent(contentUpdates.cache, report)
const sync = createSync(createCloud(backend))
const stores = createStores({ storage: sync.storage }, {}, report)
const errors = createErrorReports(
  createErrorReporter(backend),
  () => !LOCAL_BUILD && selectErrorReports(stores.settings.getState()),
)
reportNow = errors.report
for (const [thrown, path] of early.splice(0)) errors.report(thrown, path)
const { locale } = stores.settings.getState()
await localeReady(locale)
await i18n.changeLanguage(locale)
const content = createContent()
const repositories = createRepositories(stores, content)
const auth = createAuth(backend)
const signedIn = () => {
  firstScreenShown()
  return auth.current()
}
const router = createAppRouter({ ...stores, ...repositories, content, signedIn })
const shown = router.subscribe('onResolved', () => {
  shown()
  document.getElementById('launch-mark')?.remove()
  setTimeout(firstScreenShown, AFTER_FIRST_SCREEN_MS)
})

void firstScreen
  .then(() =>
    sweepRecordingFiles(
      keptRecordingFiles(stores.recordings.getState(), sync.setAside(RECORDINGS_STORAGE_KEY)),
    ),
  )
  .catch(() => undefined)

createRoot(rootElement).render(
  <StrictMode>
    <App
      stores={stores}
      repositories={repositories}
      services={createServices()}
      auth={auth}
      sync={sync}
      publicLibrary={createPublicLibrary(backend)}
      profile={createProfile(backend)}
      groups={createGroups(backend)}
      chordShare={createChordShare(backend)}
      admin={createAdmin(backend)}
      features={createFeatures(backend)}
      contentEditing={createContentEditing(backend)}
      contentSources={createContentSources(backend)}
      errors={errors}
      router={router}
    />
  </StrictMode>,
)

void firstScreen.then(() => startContentUpdates(contentUpdates))
void firstScreen.then(lessonTextsReady).catch(() => undefined)
