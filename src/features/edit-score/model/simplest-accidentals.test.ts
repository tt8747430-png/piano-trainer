import { expect, it } from 'vitest'
import { midi, noteName, TICKS_PER_BEAT } from '@piano/music'
import { readDraft, type PieceMusic } from '@/entities/piece'
import { commandFor, commandState } from './commands'
import type { EditorAction } from './state'
import { createEditorStore } from './store'

const NO_PAGE = { recording: false, lasso: false }

const at = (beat: number, layer: 'rh' | 'lh', extend = false): EditorAction => ({
  type: 'place',
  tick: beat * TICKS_PER_BEAT,
  layer,
  extend,
})

const opened = (hands: PieceMusic['hands'], actions: readonly EditorAction[]) => {
  const store = createEditorStore(
    readDraft({ key: 'C', meter: '4/4', tempo: 80, pattern: 'r1', lines: ['{verse} C C'], hands }),
    () => undefined,
  )
  for (const action of actions) store.dispatch(action)
  return store
}

const named = (store: ReturnType<typeof opened>, hand: 'rh' | 'lh') =>
  store
    .getState()
    .draft.hands[hand].map((n) => noteName(n.spelled))
    .join(' ')

it('respells the chosen notes only, and moves no pitch', () => {
  const store = opened({ rh: 'Db5/1 D5/1 Eb5/1 E5/1 | Db5/1 D5/3', lh: '- | -' }, [
    at(0, 'rh'),
    at(3, 'rh', true),
  ])
  const before = store.getState().draft.hands.rh.map((n) => n.midi)
  store.dispatch({ type: 'simplifyAccidentals' })
  expect(named(store, 'rh')).toBe('C# D D# E D♭ D')
  expect(store.getState().draft.hands.rh.map((n) => n.midi)).toEqual(before)
  const once = store.getState().draft
  store.dispatch({ type: 'simplifyAccidentals' })
  expect(store.getState().draft).toBe(once)
})

it('spells both hands together when both are chosen', () => {
  const store = opened({ rh: 'F#4/4 | C5/4', lh: 'D#3/4 | C3/4' }, [at(0, 'rh'), at(0, 'lh', true)])
  store.dispatch({ type: 'simplifyAccidentals' })
  expect([named(store, 'rh'), named(store, 'lh')]).toEqual(['G♭ C', 'E♭ C'])
})

it('asks for a note when none is chosen', () => {
  const command = 'score/simplify-accidentals'
  expect(commandFor({ type: 'simplifyAccidentals' })).toBe(command)
  const none = opened({ rh: 'r/4 | C5/4', lh: 'C3/4 | C3/4' }, [at(0, 'rh')])
  expect(commandState(command, none.getState(), NO_PAGE)).toMatchObject({
    enabled: false,
    reason: 'reason.chooseNote',
  })
  const one = opened({ rh: 'Db5/4 | -', lh: '- | -' }, [at(0, 'rh')])
  expect(commandState(command, one.getState(), NO_PAGE).enabled).toBe(true)
})

it('respells the grace notes with their notes, and leaves a quarter tone alone', () => {
  const store = opened({ rh: 'C5/1 D5/1 E5/2 | -', lh: '- | -' }, [at(1, 'rh')])
  store.dispatch({ type: 'grace' })
  store.dispatch({ type: 'key', key: midi(73), time: 0 })
  store.dispatch({ type: 'respell' })
  store.dispatch({ type: 'deselect' })
  const graces = () =>
    store.getState().draft.hands.rh[1]?.marks?.grace?.map((g) => noteName(g.spelled))
  const before = graces()
  store.dispatch({ type: 'simplifyAccidentals' })
  expect([before, graces()]).toEqual([['D♭'], ['C#']])
  store.dispatch({ type: 'quarterTone', accidental: 'three-quarter-flat' })
  const marked = store.getState().draft
  store.dispatch({ type: 'simplifyAccidentals' })
  expect(store.getState().draft.hands.rh[1]?.spelled).toEqual(marked.hands.rh[1]?.spelled)
})

it('a bar without a chord is spelled by the chord held into it', () => {
  const spelled = (lines: string) => {
    const store = createEditorStore(
      readDraft({
        key: 'C',
        meter: '4/4',
        tempo: 80,
        pattern: 'r1',
        lines: [`{verse} ${lines}`],
        hands: { rh: 'C5/4 | C5/4 | A4/1 G#4/3 | A4/4', lh: '- | - | - | -' },
      }),
      () => undefined,
    )
    store.dispatch(at(9, 'rh'))
    store.dispatch({ type: 'simplifyAccidentals' })
    return named(store, 'rh')
  }
  expect(spelled('C A♭ _ C')).toBe(spelled('C A♭ A♭ C'))
})
