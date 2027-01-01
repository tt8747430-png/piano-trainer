import { memo } from 'react'
import { expect, it, vi } from 'vitest'
import { render } from 'vitest-browser-react'
import { readDraft } from '@/entities/piece'
import { createSettingsStore, SettingsStoreProvider } from '@/entities/settings'
import { createEditorStore, ScoreEditorContext, stillEditor } from '@/features/edit-score'
import { createWebAudioOutput } from '@/shared/api/audio'
import { createWebArranger } from '@/shared/api/midi'
import { allLocalesReady } from '@/shared/i18n'
import { ServicesProvider } from '@/shared/lib/services'
import { TICKS_PER_BEAT } from '@piano/music'
import '@/styles/index.css'
import type { SystemSheet } from '../model/system-sheets'
import { ScoreSheet } from './ScoreSheet'

const drawn = vi.hoisted(() => vi.fn())

vi.mock('./EditSheetSystem', () => ({
  EditSheetSystem: memo(function EditSheetSystem({ sheet }: { sheet: SystemSheet }) {
    drawn(sheet.system.bars[0]?.index)
    return null
  }),
}))

await allLocalesReady()

it('draws only the line of the caret again when the caret steps along it', async () => {
  const bars = Array.from({ length: 16 }, () => 'C5/1 D5/1 E5/1 F5/1').join(' | ')
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: [`{verse} ${Array.from({ length: 16 }, () => 'C').join(' ')}`],
      hands: { rh: bars, lh: bars },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  const still = stillEditor(store, { field: null, openField: () => undefined })
  await render(
    <ServicesProvider
      services={{ audio: createWebAudioOutput(), midi: null, arranger: createWebArranger() }}
    >
      <SettingsStoreProvider store={createSettingsStore()}>
        <ScoreEditorContext value={{ ...still, view: { ...still.view, layout: 'page' } }}>
          <ScoreSheet covered={undefined} />
        </ScoreEditorContext>
      </SettingsStoreProvider>
    </ServicesProvider>,
  )
  await expect.poll(() => new Set(drawn.mock.calls.flat()).size).toBeGreaterThan(2)
  await new Promise((done) => setTimeout(done, 300))
  drawn.mockClear()
  store.dispatch({ type: 'place', tick: TICKS_PER_BEAT, layer: 'rh' })
  await expect.poll(() => drawn.mock.calls.length).toBeGreaterThan(0)
  expect(new Set(drawn.mock.calls.flat())).toEqual(new Set([0]))
})
