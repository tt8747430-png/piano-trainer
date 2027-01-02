import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router'
import { afterEach, expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { elementIn } from '@piano/ui/lib'
import type { Lesson } from '@/entities/lesson'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { contentSources } from '@/features/edit-text'
import { fakeServer } from '@/features/edit-text/testing/server'
import { allLocalesReady, i18n } from '@/shared/i18n'
import { writePo } from '@/shared/lib/content-source'
import { ContentEditingProvider } from '@/shared/lib/content-editing'
import { ContentSourcesProvider } from '@/shared/lib/content-sources'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { ServicesProvider } from '@/shared/lib/services'
import { AskHost, PageToolbarHost, Toaster } from '@piano/ui'
import '@/styles/index.css'
import { TextEditorPage } from './TextEditorPage'

await allLocalesReady()
afterEach(() => i18n.changeLanguage('en'))

const PLAIN: Lesson = {
  id: 'chords',
  title: { en: 'Chords', ru: 'Аккорды' },
  summary: { en: 'Three keys.', ru: 'Три клавиши.' },
  sections: [],
}

async function opened() {
  const server = fakeServer()
  server.publish('lesson', PLAIN.id, PLAIN)
  const root = createRootRoute({
    component: () => (
      <PageToolbarHost>
        <Outlet />
        <AskHost />
        <Toaster />
      </PageToolbarHost>
    ),
  })
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const router = createRouter({
    history: createMemoryHistory({ initialEntries: ['/admin/texts/lesson/chords'] }),
    routeTree: root.addChildren([
      shell.addChildren([
        createRoute({
          getParentRoute: () => shell,
          path: '/admin/texts/$kind/$textId',
          component: TextEditorPage,
        }),
      ]),
    ]),
  })
  await render(
    <ContentEditingProvider editing={server.editing}>
      <ContentSourcesProvider sources={server.sources}>
        <ServicesProvider
          services={{
            audio: createWebAudioOutput(),
            midi: pretendKeyboard().port,
            arranger: createWebArranger(),
          }}
        >
          <SettingsStoreProvider store={createSettingsStore()}>
            <RouterProvider router={router} />
          </SettingsStoreProvider>
        </ServicesProvider>
      </ContentSourcesProvider>
    </ContentEditingProvider>,
  )
  return server
}

const publish = async () => {
  await page.getByRole('button', { name: 'Publish', exact: true }).click()
  const question = page.getByRole('alertdialog')
  await question.getByRole('button', { name: 'Publish' }).click()
  await expect.element(question).not.toBeInTheDocument()
}

it('shows the English text in its preview when the app is in Russian', async () => {
  await i18n.changeLanguage('ru')
  await opened()
  const preview = page.getByRole('region', { name: 'Просмотр', exact: true })
  await expect.element(preview.getByRole('heading', { name: 'Chords' })).toBeVisible()
})

it('says what is published, and that a publish that failed was not one', async () => {
  const server = await opened()
  await expect.element(page.getByText('Lesson · Published')).toBeVisible()
  server.failNextPublish()
  await publish()
  await expect
    .element(page.getByText('You’re offline. Try again when you reconnect.'))
    .toBeVisible()
  await publish()
  await expect.element(page.getByText('Lesson · Published')).toBeVisible()
})

it('keeps a translation still to correct when an imported file leaves it empty', async () => {
  await opened()
  const [written] = contentSources([{ kind: 'lesson', id: PLAIN.id, body: PLAIN }]).sources
  if (!written) throw new Error('The lesson is written')
  const empty = Object.entries(written.catalog).map(([hash, entry]) => [
    hash,
    { ...entry, tgt: '' },
  ])
  await page.getByText('Русский', { exact: true }).click()
  const title = page.getByRole('textbox').first()
  await title.fill('<9/> до')
  await expect.element(title).toHaveAttribute('aria-invalid', 'true')
  const input = elementIn(document.body, 'input[type=file]', HTMLInputElement)
  if (!input) throw new Error('A file can be chosen')
  await userEvent.upload(input, new File([writePo(Object.fromEntries(empty), 'ru')], 'lesson.po'))
  await expect.element(page.getByText(/^Imported/)).toBeVisible()
  await expect.element(title).toHaveValue('<9/> до')
})

it('names the place a file to import can’t be read at', async () => {
  await opened()
  await page.getByText('Русский', { exact: true }).click()
  await expect.element(page.getByRole('textbox').first()).toBeVisible()
  const input = elementIn(document.body, 'input[type=file]', HTMLInputElement)
  if (!input) throw new Error('A file can be chosen')
  await userEvent.upload(input, new File(['msgid "Chords\nmsgstr "Аккорды"\n'], 'lesson.po'))
  await expect.element(page.getByText(/can’t be read here: msgid "Chords/)).toBeVisible()
})
