import { createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { expect, it, vi } from 'vitest'
import { page, userEvent } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { readDraft } from '@/entities/piece'
import { createTakesStore, takeId, TakesStoreProvider, type Take } from '@/entities/take'
import {
  createEditorStore,
  type EditorTakes,
  ScoreEditorContext,
  stillEditor,
} from '@/features/edit-score'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { ShortcutsProvider } from '@piano/ui/lib'
import '@/styles/index.css'
import { TakesPage } from './TakesPage'

await allLocalesReady()

const TAKE: Take = {
  id: takeId(1),
  pieceId: 'song',
  name: 'First try',
  made: 0,
  tempo: 80,
  meter: '4/4',
  fromBar: 1,
  notes: [],
  pedals: [],
  length: 1000,
  bars: [0],
}

const shown = async (acts: Partial<EditorTakes>) => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C'],
      hands: { rh: 'C5/1 D5/1 E5/1 F5/1', lh: 'C3/4' },
    }),
    () => undefined,
  )
  const still = stillEditor(store)
  const takes = createTakesStore()
  takes.setState({ takes: [TAKE] })
  const root = createRootRoute({
    component: () => (
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <TakesStoreProvider store={takes}>
          <ScoreEditorContext value={{ ...still, takes: { ...still.takes, open: true, ...acts } }}>
            <ShortcutsProvider mac>
              <TakesPage />
            </ShortcutsProvider>
          </ScoreEditorContext>
        </TakesStoreProvider>
      </ServicesProvider>
    ),
  })
  await render(<RouterProvider router={createRouter({ routeTree: root })} />)
}

it('shows what can be done with the chosen recordings', async () => {
  const download = vi.fn()
  await shown({ download })
  await page.getByRole('button', { name: 'Select' }).click()
  await page.getByRole('checkbox').click()
  await page.getByRole('button', { name: 'Download', exact: true }).click()
  expect(download).toHaveBeenCalledWith(TAKE)
})

it('ends selecting on the first Escape and leaves on the next', async () => {
  const leave = vi.fn()
  await shown({ leave })
  await page.getByRole('button', { name: 'Select' }).click()
  await userEvent.keyboard('{Escape}')
  await expect.element(page.getByRole('button', { name: 'Select' })).toBeVisible()
  expect(leave).not.toHaveBeenCalled()
  await userEvent.keyboard('{Escape}')
  expect(leave).toHaveBeenCalledOnce()
})

it('starts selecting with the recording that is held', async () => {
  await shown({})
  const row = page.getByRole('listitem').getByText('First try').element()
  row.dispatchEvent(
    new PointerEvent('pointerdown', { bubbles: true, isPrimary: true, pointerType: 'touch' }),
  )
  await expect.element(page.getByRole('checkbox', { checked: true })).toBeVisible()
})
