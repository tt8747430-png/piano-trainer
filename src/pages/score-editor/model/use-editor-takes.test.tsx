import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import {
  catalogSongSource,
  composeSongs,
  createPiecesStore,
  PiecesStoreProvider,
  readDraft,
  SongsProvider,
} from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createTakesStore, takeId, TakesStoreProvider } from '@/entities/take'
import { createEditorStore, exampleTarget } from '@/features/edit-score'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger, type MidiPort, type MidiStatus } from '@/shared/api/midi'
import { pretendKeyboard } from '@/shared/api/midi/testing/port'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { midi } from '@piano/music'
import { Toaster } from '@piano/ui'
import '@/styles/index.css'
import { useEditorTakes } from './use-editor-takes'

await allLocalesReady()

const nothing = () => undefined
const MUSIC = { key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C'] } as const
const CONNECTED: MidiStatus = { state: 'connected', devices: ['Piano'] }

async function opened(at: string, port: Partial<MidiPort>, takes = createTakesStore()) {
  const store = createEditorStore(readDraft(MUSIC), nothing)
  const target = exampleTarget('Example', MUSIC, nothing, nothing)
  const Editor = () => {
    const recording = useEditorTakes(target, store, 'Example', nothing)
    return (
      <>
        <button onClick={recording.record}>Record</button>
        <output>{recording.stage}</output>
        <Toaster />
      </>
    )
  }
  const services = {
    audio: createWebAudioOutput(),
    midi: { ...pretendKeyboard().port, ...port },
    arranger: createWebArranger(),
  }
  await render(
    <ServicesProvider services={services}>
      <SettingsStoreProvider store={createSettingsStore()}>
        <PiecesStoreProvider store={createPiecesStore()}>
          <SongsProvider repository={composeSongs([catalogSongSource])}>
            <ProgressStoreProvider store={createProgressStore()}>
              <TakesStoreProvider store={takes}>
                <RouterProvider
                  router={createRouter({
                    routeTree: createRootRoute({ component: Editor }),
                    history: createMemoryHistory({ initialEntries: [at] }),
                  })}
                />
              </TakesStoreProvider>
            </ProgressStoreProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
}

it('says there is no room left instead of recording, wherever Record is pressed', async () => {
  const takes = createTakesStore()
  const note = { midi: midi(60), at: 0, held: 1, velocity: 80 }
  takes.setState({
    takes: [
      {
        id: takeId(1),
        pieceId: 'song',
        made: 0,
        tempo: 80,
        meter: '4/4',
        fromBar: 1,
        notes: Array.from({ length: 60_000 }, () => note),
        pedals: [],
        length: 1,
        bars: [0],
      },
    ],
  })
  await opened('/', { current: () => CONNECTED }, takes)
  await page.getByRole('button', { name: 'Record' }).click()
  await expect.element(page.getByText(/Recording storage is full/)).toBeVisible()
  await expect.element(page.getByRole('status')).toHaveTextContent('idle')
})

it('waits for the keyboard to connect before it answers a link that records', async () => {
  let status: MidiStatus | null = null
  let connect: (status: MidiStatus) => void = nothing
  const connecting = new Promise<MidiStatus>((resolve) => {
    connect = resolve
  })
  await opened('/?record=true', { current: () => status, reconnect: () => connecting })
  await expect.element(page.getByRole('status')).toHaveTextContent('idle')
  status = CONNECTED
  connect(CONNECTED)
  await expect.element(page.getByRole('status')).toHaveTextContent('counting')
  await expect.element(page.getByText(/requires a MIDI keyboard/)).not.toBeInTheDocument()
})
