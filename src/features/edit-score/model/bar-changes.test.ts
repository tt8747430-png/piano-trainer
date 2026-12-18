import { describe, expect, it } from 'vitest'
import { barsOf, readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { parseKey, TICKS_PER_BEAT } from '@/shared/lib/music'
import { createEditorStore } from './store'

const MUSIC: PieceMusic = {
  key: 'C',
  meter: '4/4',
  tempo: 80,
  pattern: 'r1',
  lines: ['{verse} C F G C', '{chorus} F C G C'],
}

const opened = () => createEditorStore(readDraft(MUSIC), () => undefined)

const lines = (store: ReturnType<typeof opened>) => writeDraft(store.getState().draft).lines

const D_MAJOR = parseKey('D')
if (!D_MAJOR) throw new Error('D names a key')

describe('changing the key, meter and tempo at a bar', () => {
  it('changes the key from the bar chosen, and undoes it', () => {
    const store = opened()
    store.dispatch({ type: 'barKey', bar: 2, key: D_MAJOR })
    expect(lines(store)).toEqual(['{verse} C F {key=D} G C', '{chorus} F C G C'])
    store.dispatch({ type: 'undo' })
    expect(lines(store)).toEqual(MUSIC.lines)
  })

  it('changes the meter from the bar chosen with its grouping, and fits the bars to it', () => {
    const store = opened()
    store.dispatch({ type: 'time', bar: 5, time: { meter: '7/8', grouping: [3, 2, 2] } })
    expect(lines(store)).toEqual(['{verse} C F G C', '{chorus} F {meter=7/8 group=3+2+2} C G C'])
    store.dispatch({ type: 'time', bar: 6, time: { meter: '4/4' } })
    expect(lines(store)).toEqual([
      '{verse} C F G C',
      '{chorus} F {meter=7/8 group=3+2+2} C {meter=4/4} G C',
    ])
    store.dispatch({ type: 'undo' })
    store.dispatch({ type: 'undo' })
    expect(lines(store)).toEqual(MUSIC.lines)
  })

  it('keeps a grouping for the song’s opening meter only when it fills the bar', () => {
    const store = opened()
    store.dispatch({ type: 'time', bar: 0, time: { meter: '7/8', grouping: [3, 0, 4] } })
    expect(store.getState().draft.grouping).toBeUndefined()
    store.dispatch({ type: 'time', bar: 0, time: { meter: '7/8', grouping: [2, 2, 3] } })
    expect(store.getState().draft.grouping).toEqual([2, 2, 3])
  })

  it('marks a tempo change at a bar or inside it, flags it, and takes it away', () => {
    const store = opened()
    const start = barsOf(store.getState().draft)[4]?.start ?? 0
    store.dispatch({ type: 'tempoChange', tempo: 120, text: 'Faster', at: start })
    expect(lines(store)).toEqual(['{verse} C F G C', '{chorus} {tempo=120 text=Faster} F C G C'])
    store.dispatch({ type: 'tempoChange', tempo: null, at: start })
    store.dispatch({ type: 'tempoChange', tempo: 96, word: 'andante', at: start + TICKS_PER_BEAT })
    store.dispatch({ type: 'place', tick: start + TICKS_PER_BEAT, layer: 'chords' })
    store.dispatch({ type: 'tempoFlag', flag: 'approx' })
    expect(lines(store)).toEqual([
      '{verse} C F G C',
      '{chorus} {tempo=96 at=1 word=andante approx} F C G C',
    ])
    store.dispatch({ type: 'tempoChange', tempo: 80, at: start })
    expect(lines(store)[1]).toBe('{chorus} {tempo=80} {tempo=96 at=1 word=andante approx} F C G C')
    Array.from({ length: 5 }).forEach(() => store.dispatch({ type: 'undo' }))
    expect(lines(store)).toEqual(MUSIC.lines)
  })
})
