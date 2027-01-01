import { Toaster } from '@piano/ui'
import type { ReactNode } from 'react'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { renderHook } from 'vitest-browser-react'
import { createPiecesStore, PiecesStoreProvider } from '@/entities/piece'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { createMemoryStorage } from '@/shared/lib'
import { tappedLine } from '@/shared/lib/exercise/testing'
import { ServicesProvider } from '@/shared/lib/services'
import '@/styles/index.css'
import { useLiveTempo } from './use-live-tempo'

await allLocalesReady()

it('takes the Undo of a cleared live tempo away once its settings change', async () => {
  const store = createPiecesStore({ storage: createMemoryStorage(), otherTabs: new EventTarget() })
  const services = { audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }
  const song = tappedLine('C4@0/rh D4@2/rh E4@4/rh F4@6/rh')
  const { result, act } = await renderHook(() => useLiveTempo('silent', song, [], 90), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ServicesProvider services={services}>
        <PiecesStoreProvider store={store}>
          {children}
          <Toaster />
        </PiecesStoreProvider>
      </ServicesProvider>
    ),
  })
  await act(() => result.current.clear())
  const undo = page.getByRole('button', { name: 'Undo' })
  await expect.element(undo).toBeVisible()
  await act(() => result.current.setOptions({ ...result.current.options, sensitivity: 90 }))
  await expect.element(undo).not.toBeInTheDocument()
  expect(result.current.options.sensitivity).toBe(90)
})
