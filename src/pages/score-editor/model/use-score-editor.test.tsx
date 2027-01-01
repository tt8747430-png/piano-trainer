import { createRootRoute, createRouter, RouterProvider } from '@tanstack/react-router'
import { flushSync } from 'react-dom'
import { expect, it } from 'vitest'
import { render } from 'vitest-browser-react'
import {
  catalogSongSource,
  composeSongs,
  createHistoryStore,
  createPiecesStore,
  HistoryStoreProvider,
  PiecesStoreProvider,
  SongsProvider,
} from '@/entities/piece'
import { createProgressStore, ProgressStoreProvider } from '@/entities/progress'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createTakesStore, TakesStoreProvider } from '@/entities/take'
import { exampleTarget, type ScoreEditorValue } from '@/features/edit-score'
import { setScoreView } from '@/features/preferences'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { ServicesProvider } from '@/shared/lib/services'
import { midi } from '@piano/music'
import { useScoreEditor } from './use-score-editor'

const nothing = () => undefined

it('stays as it is while notes are typed, so only what shows them renders again', async () => {
  const target = exampleTarget(
    'Example',
    {
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
      hands: { rh: 'C5/4 | F5/4', lh: 'C3/4 | F3/4' },
    },
    nothing,
    nothing,
  )
  const seen: ScoreEditorValue[] = []
  const Editor = () => {
    seen.push(useScoreEditor(target, nothing))
    return null
  }
  const settings = createSettingsStore()
  const services = { audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }
  await render(
    <ServicesProvider services={services}>
      <SettingsStoreProvider store={settings}>
        <PiecesStoreProvider store={createPiecesStore()}>
          <SongsProvider repository={composeSongs([catalogSongSource])}>
            <HistoryStoreProvider store={createHistoryStore()}>
              <ProgressStoreProvider store={createProgressStore()}>
                <TakesStoreProvider store={createTakesStore()}>
                  <RouterProvider
                    router={createRouter({ routeTree: createRootRoute({ component: Editor }) })}
                  />
                </TakesStoreProvider>
              </ProgressStoreProvider>
            </HistoryStoreProvider>
          </SongsProvider>
        </PiecesStoreProvider>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  const opened = seen.at(-1)
  if (!opened) throw new Error('The editor did not open')
  const { length } = seen
  const before = opened.store.getState().draft
  flushSync(() => {
    opened.store.dispatch({ type: 'key', key: midi(64), time: 0, together: 0 })
    opened.store.dispatch({ type: 'key', key: midi(65), time: 1000, together: 0 })
  })
  expect(opened.store.getState().draft).not.toBe(before)
  expect(seen).toHaveLength(length)
  flushSync(() => setScoreView(settings, { followPlayhead: false }))
  expect(seen.length).toBeGreaterThan(length)
  const now = seen.at(-1)
  expect(now?.actions).toBe(opened.actions)
  expect(now?.view).toBe(opened.view)
  expect(now?.takes).toBe(opened.takes)
  expect(now?.transport).toBe(opened.transport)
  expect(now?.meta).toBe(opened.meta)
})
