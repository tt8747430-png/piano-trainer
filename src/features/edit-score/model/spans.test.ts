import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { TICKS_PER_BEAT } from '@piano/music'
import { createEditorStore } from './store'

const BEAT = TICKS_PER_BEAT

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F'],
  staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1 | G5/2 r/2' }],
}

const opened = () => createEditorStore(readDraft(MUSIC), () => undefined)

type Store = ReturnType<typeof opened>

const chosen = (store: Store, from: number, to: number) =>
  store.setState({
    layer: 'staff0',
    selection: {
      anchor: { from: from * BEAT, to: from * BEAT + 1 },
      head: { from: to * BEAT, to: to * BEAT + 1 },
    },
  })

const spans = (store: Store) => writeDraft(store.getState().draft).staves?.[0]?.spans

describe('slurs and hairpins in the editor', () => {
  it('moves a slur’s end and middle anywhere, and keeps the slur in hand after undo', () => {
    const store = opened()
    chosen(store, 0, 2)
    store.dispatch({ type: 'line', line: 'slur' })
    const slur = { layer: 'staff0', tick: 0, kind: 'slur' } as const
    store.dispatch({ type: 'chooseMark', mark: slur })
    store.dispatch({ type: 'slurEnd', end: 'end', to: { x: 3.25, y: -1.5 } })
    store.dispatch({ type: 'arch', to: { x: -12, y: 4.75 } })
    expect(spans(store)?.[0]?.offset).toEqual({
      slurTail: { x: 3.25, y: -1.5 },
      arch: { x: -12, y: 4.75 },
    })
    store.dispatch({ type: 'undo' })
    store.dispatch({ type: 'undo' })
    expect(spans(store)?.[0]?.offset).toBeUndefined()
    expect(store.getState()).toMatchObject({ mark: slur, selection: null })
  })

  it('keeps a line in hand through undo and redo when its start was dragged', () => {
    const store = opened()
    chosen(store, 0, 2)
    store.dispatch({ type: 'line', line: 'slur' })
    store.dispatch({ type: 'chooseMark', mark: { layer: 'staff0', tick: 0, kind: 'slur' } })
    store.dispatch({ type: 'stretchMark', from: 0, end: 'start', to: BEAT })
    const start = () => store.getState().mark?.tick
    expect(start()).toBe(BEAT)
    store.dispatch({ type: 'undo' })
    expect(start()).toBe(0)
    store.dispatch({ type: 'redo' })
    expect(start()).toBe(BEAT)
  })

  it('bends a slur’s middle as far as its ends go', () => {
    const store = opened()
    chosen(store, 0, 2)
    store.dispatch({ type: 'line', line: 'slur' })
    store.dispatch({ type: 'chooseMark', mark: { layer: 'staff0', tick: 0, kind: 'slur' } })
    store.dispatch({ type: 'slurEnd', end: 'end', to: { x: 0, y: 90 } })
    store.dispatch({ type: 'arch', to: { x: 0, y: 90 } })
    const offset = spans(store)?.[0]?.offset
    expect(offset?.arch?.y).toBeGreaterThan(16)
    expect(offset?.arch?.y).toBe(offset?.slurTail?.y)
  })

  it('draws a slur over the chosen notes, drags its end to a rest, and undoes both', () => {
    const store = opened()
    chosen(store, 0, 2)
    store.dispatch({ type: 'line', line: 'slur' })
    expect(spans(store)).toEqual([
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
    ])
    store.dispatch({ type: 'chooseMark', mark: { layer: 'staff0', tick: 0, kind: 'slur' } })
    store.dispatch({ type: 'stretchMark', from: 0, end: 'end', to: 6 * BEAT })
    expect(spans(store)).toEqual([
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 2, beat: '2' } },
    ])
    store.dispatch({ type: 'undo' })
    expect(spans(store)).toEqual([
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
    ])
    store.dispatch({ type: 'undo' })
    expect(spans(store)).toBeUndefined()
  })

  it('tells two slurs from one note apart by their ends', () => {
    const two = [
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '3' } },
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '1' } },
    ] as const
    const store = createEditorStore(
      readDraft({ ...MUSIC, staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1 | G5/2 r/2', spans: two }] }),
      () => undefined,
    )
    const short = { layer: 'staff0', tick: 0, kind: 'slur', to: BEAT } as const
    store.dispatch({ type: 'chooseMark', mark: short })
    store.dispatch({ type: 'stretchMark', from: 0, until: BEAT, end: 'end', to: 2 * BEAT })
    expect(spans(store)).toEqual([two[0], { ...two[1], to: { bar: 1, beat: '2' } }])
    store.dispatch({ type: 'stretchMark', from: 0, until: BEAT, end: 'end', to: BEAT, joins: true })
    expect(spans(store)).toEqual(two)
    store.dispatch({ type: 'slurEnd', end: 'end', to: { x: 1, y: 2 } })
    expect(spans(store)?.[0]).toEqual(two[0])
    store.dispatch({ type: 'delete' })
    expect(spans(store)).toEqual([two[0]])
  })

  it('keeps hold of the shorter slur when its end is dragged back onto the start', () => {
    const two = [
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '3' } },
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '2' } },
    ] as const
    const store = createEditorStore(
      readDraft({ ...MUSIC, staves: [{ notes: 'C5/1 D5/1 E5/1 F5/1 | G5/2 r/2', spans: two }] }),
      () => undefined,
    )
    const until = 2 * BEAT
    store.dispatch({
      type: 'chooseMark',
      mark: { layer: 'staff0', tick: 0, kind: 'slur', to: until },
    })
    store.dispatch({ type: 'stretchMark', from: 0, until, end: 'end', to: BEAT })
    store.dispatch({ type: 'stretchMark', from: 0, until, end: 'end', to: 0, joins: true })
    store.dispatch({ type: 'delete' })
    expect(spans(store)).toEqual([two[0]])
  })

  it('nests a slur inside another and draws a hairpin across the barline', () => {
    const store = opened()
    chosen(store, 0, 3)
    store.dispatch({ type: 'line', line: 'slur' })
    chosen(store, 1, 2)
    store.dispatch({ type: 'line', line: 'slur' })
    chosen(store, 2, 4)
    store.dispatch({ type: 'line', line: 'cresc' })
    expect(spans(store)).toEqual([
      { kind: 'slur', from: { bar: 1, beat: '0' }, to: { bar: 1, beat: '3' } },
      { kind: 'slur', from: { bar: 1, beat: '1' }, to: { bar: 1, beat: '2' } },
      { kind: 'hairpin', form: 'cresc', from: { bar: 1, beat: '2' }, to: { bar: 2, beat: '0' } },
    ])
  })

  it('moves a span with the music when a bar is inserted before it', () => {
    const store = opened()
    chosen(store, 2, 4)
    store.dispatch({ type: 'line', line: 'dim' })
    store.dispatch({ type: 'place', tick: 0, layer: 'staff0' })
    store.dispatch({ type: 'bars', edit: 'insertBefore' })
    expect(spans(store)).toEqual([
      { kind: 'hairpin', form: 'dim', from: { bar: 2, beat: '2' }, to: { bar: 3, beat: '0' } },
    ])
  })
})
