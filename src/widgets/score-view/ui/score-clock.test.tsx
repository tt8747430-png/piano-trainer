import { expect, it } from 'vitest'
import { page } from 'vitest/browser'
import { render } from 'vitest-browser-react'
import { barTicks } from '@piano/music'
import { createPiecesStore, PiecesStoreProvider, readDraft } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import {
  arrangeDraft,
  createEditorStore,
  ScoreEditorContext,
  stillEditor,
} from '@/features/edit-score'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { schedule } from '@/shared/lib/schedule'
import { ServicesProvider } from '@/shared/lib/services'
import { ScoreClock } from './ScoreClock'

await allLocalesReady()

it('runs with the music, and names the caret’s time while nothing sounds', async () => {
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 60,
      pattern: 'r1',
      lines: ['{verse} C F G C'],
      hands: { rh: 'C5/1 | D5/1 | E5/1 | F5/1', lh: 'C3/1 | F3/1 | G3/1 | C3/1' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: barTicks('4/4'), layer: 'rh' })
  const performance = arrangeDraft(store.getState().draft)
  const pass = schedule(performance, { tempo: 60, hands: { rh: true, lh: true, staff: true } })
  const handle = { from: 0, until: 100 }
  const audio = { ...createWebAudioOutput(), now: () => 12.5, isPlaying: () => true }
  const settings = createSettingsStore()
  const pieces = createPiecesStore()
  const Clock = ({ sounding }: { sounding: boolean }) => (
    <ServicesProvider services={{ audio, midi: null, arranger: createWebArranger() }}>
      <SettingsStoreProvider store={settings}>
        <PiecesStoreProvider store={pieces}>
          <ScoreEditorContext
            value={{ ...stillEditor(store), heard: sounding ? { handle, pass } : null }}
          >
            <ScoreClock performance={performance} pieceId="song" />
          </ScoreEditorContext>
        </PiecesStoreProvider>
      </SettingsStoreProvider>
    </ServicesProvider>
  )
  const screen = await render(<Clock sounding={false} />)
  await expect.element(page.getByText('0:04')).toBeVisible()
  await screen.rerender(<Clock sounding />)
  await expect.element(page.getByText('0:12')).toBeVisible()
  await screen.rerender(<Clock sounding={false} />)
  await expect.element(page.getByText('0:04')).toBeVisible()
})
