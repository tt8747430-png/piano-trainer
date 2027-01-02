import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { i18n, localeReady } from '@/shared/i18n'
import { selectErrorReports } from '@/entities/settings'
import { keptRecordingFiles, RECORDINGS_STORAGE_KEY } from '@/entities/recording'
import { sweepRecordingFiles } from '@/shared/api/audio'
import { lessonTextsReady } from '@/shared/api/content'
import { createSupabaseErrorReporter } from '@/shared/api/errors'
import { createSupabaseCloud } from '@/shared/api/sync'
import { LOCAL_BUILD } from '@/shared/config'
import { createErrorReports } from '@/shared/lib/error-reports'
import { takeReadyPicturesFrom } from '@piano/ui/lib'
import { App } from './app/App'
import {
  accountSavedHere,
  createBackend,
  createContent,
  createContentUpdates,
  createPorts,
  createRepositories,
  createServices,
  createStores,
  createSync,
} from './app/composition-root'
import { applyKeptContent, startContentUpdates } from './app/content/content-updates'
import { readyCover } from './app/content/ready-covers'
import { createAppRouter, fetchPageAt } from './app/router'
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
const sync = createSync(createSupabaseCloud(backend))
const stores = createStores({ storage: sync.storage, join: sync.join }, {}, report)
const errors = createErrorReports(
  createSupabaseErrorReporter(backend),
  () => !LOCAL_BUILD && selectErrorReports(stores.settings.getState()),
)
reportNow = errors.report
for (const [thrown, path] of early.splice(0)) errors.report(thrown, path)
const { locale } = stores.settings.getState()
const words = localeReady(locale)
const content = createContent()
const repositories = createRepositories(stores, content)
const ports = createPorts(backend)
const signedIn = () => {
  if (accountSavedHere() === 'ask') firstScreenShown()
  return ports.auth.current()
}
const router = createAppRouter({ ...stores, ...repositories, content, signedIn })
fetchPageAt(router)
await words.catch((thrown: unknown) => {
  document.getElementById('launch-failed')?.removeAttribute('hidden')
  throw thrown
})
await i18n.changeLanguage(locale)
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
      ports={ports}
      sync={sync}
      errors={errors}
      router={router}
    />
  </StrictMode>,
)

void firstScreen.then(() => startContentUpdates(contentUpdates))
void firstScreen.then(lessonTextsReady).catch(() => undefined)
