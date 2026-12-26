import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterContextProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { checkPlan } from '@/features/trainer'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { FloatingHost } from '@/shared/ui'
import '@/styles/index.css'
import { TrainerRunView } from './TrainerRunView'

it('counts a review by the questions missed, not by the run before it', async () => {
  const plan = checkPlan('chords:tri', () => [])
  if (!plan) throw new Error('triads have a check')
  const router = createRouter({
    routeTree: createRootRoute(),
    history: createMemoryHistory(),
  })
  await render(
    <RouterContextProvider router={router}>
      <ServicesProvider
        services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
      >
        <SettingsStoreProvider store={createSettingsStore()}>
          <ProgressStoreProvider store={createProgressStore()}>
            <FloatingHost screen="trainer">
              <TrainerRunView
                asks={plan.asks}
                rounds={10}
                runKey="trainer:chords"
                onEnded={() => undefined}
                onDone={() => undefined}
              />
            </FloatingHost>
          </ProgressStoreProvider>
        </SettingsStoreProvider>
      </ServicesProvider>
    </RouterContextProvider>,
  )
  await expect.element(page.getByText('Round 1 of 10', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Show answer' }).click()
  await page.getByRole('button', { name: 'End the run' }).click()
  await page.getByRole('button', { name: 'Review the missed ones' }).click()
  await expect.element(page.getByText('Round 1 of 1', { exact: true })).toBeVisible()
})
