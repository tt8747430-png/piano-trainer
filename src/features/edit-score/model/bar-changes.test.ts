import { describe, expect, it } from 'vitest'
import { readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { parseKey } from '@/shared/lib/music'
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

  it('marks a tempo change on a bar, and takes it away', () => {
    const store = opened()
    store.dispatch({ type: 'barTempo', bar: 4, tempo: { tempo: 120, text: 'Faster' } })
    expect(lines(store)).toEqual(['{verse} C F G C', '{chorus} {tempo=120 text=Faster} F C G C'])
    store.dispatch({ type: 'barTempo', bar: 4, tempo: null })
    expect(lines(store)).toEqual(MUSIC.lines)
  })
})
