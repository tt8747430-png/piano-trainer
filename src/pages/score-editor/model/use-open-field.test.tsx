import { expect, it } from 'vitest'
import { renderHook } from 'vitest-browser-react'
import { changedPlayer, layoutOf, partRef, readDraft } from '@/entities/piece'
import { createSettingsStore } from '@/entities/settings'
import { createEditorStore, type SheetField } from '@/features/edit-score'
import { setPracticeToggle, setScoreView } from '@/features/preferences'
import { TICKS_PER_BEAT } from '@piano/music'
import { useOpenField } from './use-open-field'

const HIDDEN: readonly SheetField[] = [
  { kind: 'chord' },
  { kind: 'lyrics', verse: 0 },
  { kind: 'fingering' },
]

const written = () => {
  return createEditorStore(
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
}

it.each(HIDDEN)('shows what the view hides when its field opens: $kind', async (field) => {
  const settings = createSettingsStore()
  setScoreView(settings, { chordSymbols: false, lyrics: false })
  setPracticeToggle(settings, 'fingerNumbers', false)
  const store = written()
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

it('shows the chord symbols of a part that leaves them out when one is typed there', async () => {
  const store = written()
  const { draft } = store.getState()
  const [piano] = layoutOf(draft, 'score').players
  if (!piano) throw new Error('No player')
  const layoutRef = partRef(piano.id)
  store.dispatch({ type: 'cast', cast: changedPlayer(draft, piano.id, { chords: false }) })
  store.dispatch({ type: 'openLayout', layoutRef })
  expect(layoutOf(store.getState().draft, layoutRef).chords).toBe(false)
  const { result, act } = await renderHook(() => useOpenField(store, createSettingsStore()))
  await act(() => {
    result.current.openField({ kind: 'chord' })
  })
  expect(layoutOf(store.getState().draft, layoutRef).chords).toBe(true)
})

it('goes back to the note place that chord symbols were opened from', async () => {
  const store = written()
  store.dispatch({ type: 'place', tick: 2 * TICKS_PER_BEAT, layer: 'rh' })
  const { result, act } = await renderHook(() => useOpenField(store, createSettingsStore()))
  await act(() => {
    result.current.openField({ kind: 'chord' })
  })
  expect(store.getState().layer).toBe('chords')
  await act(() => {
    result.current.openField(null)
  })
  expect(store.getState()).toMatchObject({ layer: 'rh', caret: 2 * TICKS_PER_BEAT })
})

it.each<readonly [SheetField['kind'], boolean]>([
  ['interval', true],
  ['clef', true],
  ['fingering', false],
])('keeps the chosen notes chosen for the %s field: %s', async (kind, kept) => {
  const store = written()
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'place', tick: 4 * TICKS_PER_BEAT, layer: 'rh', extend: true })
  const { result, act } = await renderHook(() => useOpenField(store, createSettingsStore()))
  await act(() => {
    result.current.openField(kind === 'lyrics' ? { kind, verse: 0 } : { kind })
  })
  expect(store.getState().selection !== null).toBe(kept)
})

it('opens the figures at the first chosen note, to resolve on the last', async () => {
  const store = written()
  store.dispatch({ type: 'place', tick: 0, layer: 'rh' })
  store.dispatch({ type: 'place', tick: 4 * TICKS_PER_BEAT, layer: 'rh', extend: true })
  const { result, act } = await renderHook(() => useOpenField(store, createSettingsStore()))
  await act(() => {
    result.current.openField({ kind: 'figures' })
  })
  expect(result.current.field).toEqual({ kind: 'figures', until: 4 * TICKS_PER_BEAT })
  expect(store.getState()).toMatchObject({ caret: 0, selection: null })
})
