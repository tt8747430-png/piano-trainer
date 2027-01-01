import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { CollectionsProvider, composeCollections } from '@/entities/library'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createVoicingsStore, VoicingsStoreProvider } from '@/entities/voicing-library'
import { saveNewVoicing } from '@/features/manage-voicings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { midi, pitchClass } from '@piano/music'
import { ServicesProvider } from '@/shared/lib/services'
import { PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import { VoicingsPage } from './VoicingsPage'

await allLocalesReady()

const services = { audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }

async function opened() {
  const store = createVoicingsStore({
    storage: createMemoryStorage(),
    otherTabs: new EventTarget(),
  })
  for (const name of ['Open fifths', 'Rootless', 'Spread'])
    saveNewVoicing(store, {
      name,
      root: pitchClass(0),
      keys: [midi(60), midi(64), midi(67)],
    })
  const root = createRootRoute()
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const voicings = createRoute({
    getParentRoute: () => shell,
    path: '/practice/chords/voicings',
    validateSearch: (raw: Record<string, unknown>) => ({
      q: typeof raw.q === 'string' ? raw.q : '',
      tag: typeof raw.tag === 'string' ? raw.tag : '',
    }),
    component: VoicingsPage,
  })
  const router = createRouter({
    routeTree: root.addChildren([shell.addChildren([voicings])]),
    history: createMemoryHistory({ initialEntries: ['/practice/chords/voicings'] }),
  })
  await render(
    <ServicesProvider services={services}>
      <SettingsStoreProvider store={createSettingsStore()}>
        <VoicingsStoreProvider store={store}>
          <CollectionsProvider
            repositories={{
              songs: composeCollections([]),
              exercises: composeCollections([]),
              accompaniment: composeCollections([]),
              progressions: composeCollections([]),
              voicings: composeCollections([]),
            }}
          >
            <PageToolbarHost>
              <RouterProvider router={router} />
            </PageToolbarHost>
          </CollectionsProvider>
        </VoicingsStoreProvider>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  return () => store.getState().voicings.map(({ name }) => name)
}

it('keeps the search in Select, and every voicing chosen before it', async () => {
  const names = await opened()
  const top = () => page.getByText('Open fifths').element().getBoundingClientRect().top
  await expect.element(page.getByText('Open fifths')).toBeVisible()
  const before = top()
  await page.getByRole('button', { name: 'Select', exact: true }).click()
  expect(Math.abs(top() - before)).toBeLessThan(1)
  await page.getByRole('checkbox', { name: /Open fifths/ }).click()
  await page.getByRole('searchbox').fill('rootless')
  await expect.poll(() => page.getByText('Open fifths').elements().length).toBe(0)
  await page.getByRole('checkbox', { name: /Rootless/ }).click()
  await expect.element(page.getByRole('heading', { name: '2 selected' })).toBeVisible()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect.poll(names).toEqual(['Spread'])
})

it('keeps a new voicing begun in a window closed by mistake, until it is saved', async () => {
  const names = await opened()
  const begin = async () => {
    await page.getByRole('button', { name: 'New voicing' }).first().click()
    const item = page.getByRole('menuitem', { name: 'New voicing' })
    if (item.elements().length > 0) await item.click()
  }
  const name = page.getByRole('textbox', { name: 'Name' })
  await expect.element(page.getByText('Open fifths')).toBeVisible()
  await begin()
  await name.fill('Quartal')
  await page.getByRole('button', { name: 'C4', exact: true }).click()
  await page.getByRole('button', { name: 'F4', exact: true }).click()
  await userEvent.keyboard('{Escape}')
  await expect.poll(() => name.elements().length).toBe(0)
  await begin()
  await expect.element(name).toHaveValue('Quartal')
  await page.getByRole('button', { name: 'Create', exact: true }).click()
  await expect.poll(names).toContain('Quartal')
  await expect.poll(() => name.elements().length).toBe(0)
  await begin()
  await expect.element(name).toHaveValue('')
})

it('chooses the voicings between two with Shift', async () => {
  await opened()
  await page.getByRole('button', { name: 'Select', exact: true }).click()
  await page.getByRole('checkbox').first().click()
  await page
    .getByRole('checkbox')
    .last()
    .click({ modifiers: ['Shift'] })
  await expect.element(page.getByRole('heading', { name: '3 selected' })).toBeVisible()
})
