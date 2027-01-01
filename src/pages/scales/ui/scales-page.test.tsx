import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { note, noteParam, type ScaleKind } from '@piano/music'
import { PageToolbarHost } from '@piano/ui'
import '@/styles/index.css'
import type { ScaleView } from '../model/scale-view'
import { ScalesPage } from './ScalesPage'

await allLocalesReady()

const SCALE: ScaleView = {
  root: noteParam(note('C')),
  kind: 'major',
  start: 1,
  octaves: 1,
  rhythm: 'even',
  tempo: 72,
  hands: 'both',
}

async function opened(kind: ScaleKind) {
  const root = createRootRoute()
  const shell = createRoute({ getParentRoute: () => root, id: 'shell' })
  const scales = createRoute({
    getParentRoute: () => shell,
    path: '/practice/scales',
    validateSearch: (): ScaleView => ({ ...SCALE, kind }),
    component: ScalesPage,
  })
  const router = createRouter({
    routeTree: root.addChildren([shell.addChildren([scales])]),
    history: createMemoryHistory({ initialEntries: ['/practice/scales'] }),
  })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <PageToolbarHost>
          <RouterProvider router={router} />
        </PageToolbarHost>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
}

const SCALES: readonly [ScaleKind, number][] = [
  ['major', 1],
  ['hungarian', 0],
  ['doubleHarmonic', 0],
  ['altered', 0],
]

it.each(SCALES)(
  'opens %s on its staff, with chords only where it has them',
  async (kind, grids) => {
    await opened(kind)
    const staff = page.getByRole('group', { name: 'Score', exact: true })
    await expect.element(staff.getByRole('button', { name: 'Play C' }).first()).toBeVisible()
    expect(page.getByRole('heading', { name: /^Chords\sin/ }).elements()).toHaveLength(grids)
  },
)
