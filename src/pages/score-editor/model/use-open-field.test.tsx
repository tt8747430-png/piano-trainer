import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { readDraft } from '@/entities/piece'
import { createSettingsStore } from '@/entities/settings'
import { createEditorStore, type SheetField } from '@/features/edit-score'
import { setPracticeToggle, setScoreView } from '@/features/preferences'
import { useOpenField } from './use-open-field'

const HIDDEN: readonly SheetField[] = [
  { kind: 'chord' },
  { kind: 'lyrics', verse: 0 },
  { kind: 'fingering' },
]

it.each(HIDDEN)('shows what the view hides when its field opens: $kind', async (field) => {
  const settings = createSettingsStore()
  setScoreView(settings, { chordSymbols: false, lyrics: false })
  setPracticeToggle(settings, 'fingerNumbers', false)
  const store = createEditorStore(
    readDraft({
      key: 'C',
      meter: '4/4',
      tempo: 80,
      pattern: 'r1',
      lines: ['{verse} C F'],
      hands: { rh: 'E5/2 D5/2 | C5/1', lh: 'C3/1 | -' },
    }),
    () => undefined,
  )
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  const { result, act } = await renderHook(() => useOpenField(store, settings))
  await act(() => {
    result.current.openField(field)
  })
  expect(result.current.field).toEqual(field)
  const { scoreView, practice } = settings.getState()
  expect({
    chord: scoreView.chordSymbols,
    lyrics: scoreView.lyrics,
    fingering: practice.fingerNumbers,
  }).toEqual({ chord: false, lyrics: false, fingering: false, [field.kind]: true })
})
