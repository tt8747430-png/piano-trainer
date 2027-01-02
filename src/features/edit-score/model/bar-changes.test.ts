import { describe, expect, it } from 'vitest'
import { barsOf, readDraft, writeDraft, type PieceMusic } from '@/entities/piece'
import { parseKey, TICKS_PER_BEAT } from '@piano/music'
import { tempoHere } from './caret-marks'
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

  it('changes the song’s own key from its first bar and moves no chord, as a later key does', () => {
    const store = opened()
    store.dispatch({ type: 'barKey', bar: 2, key: D_MAJOR })
    store.dispatch({ type: 'barKey', bar: 0, key: D_MAJOR })
    expect(writeDraft(store.getState().draft).key).toBe('D')
    expect(lines(store)).toEqual(MUSIC.lines)
    store.dispatch({ type: 'undo' })
    store.dispatch({ type: 'undo' })
    expect(writeDraft(store.getState().draft)).toMatchObject({ key: 'C', lines: MUSIC.lines })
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

  it('writes no tempo change after the last beat of the song', () => {
    const store = opened()
    const last = barsOf(store.getState().draft).at(-1)
    const at = (last?.start ?? 0) + (last?.bar.ticks ?? 0)
    store.dispatch({ type: 'tempoChange', tempo: 120, at })
    expect(lines(store)).toEqual(MUSIC.lines)
    expect(store.getState().past).toEqual([])
  })

  it('sets the song’s own tempo when a tempo is asked for on its first note', () => {
    const store = opened()
    store.dispatch({ type: 'tempoChange', tempo: 120, word: 'allegro' })
    expect(store.getState().draft).toMatchObject({ tempo: 120, tempoText: 'Allegro' })
    store.dispatch({ type: 'tempoChange', tempo: 132, keepsWords: true })
    expect(store.getState().draft).toMatchObject({ tempo: 132, tempoText: 'Allegro' })
    expect(lines(store)).toEqual(MUSIC.lines)
  })

  it('keeps a change’s words and note value when only its number is set', () => {
    const store = opened()
    const at = barsOf(store.getState().draft)[4]?.start ?? 0
    store.dispatch({ type: 'tempoChange', tempo: 90, unit: '8', word: 'lento', at })
    store.dispatch({ type: 'tempoChange', tempo: 92, keepsWords: true, at })
    expect(tempoHere(store.getState(), at)).toEqual({ mark: 92, unit: '8' })
    expect(lines(store)[1]).toContain('word=lento')
  })

  it('after a change, the tempo is the changed one, in the beat of the bar', () => {
    const store = createEditorStore(
      readDraft({ ...MUSIC, lines: ['{verse} C {tempo=60 unit=2} F {meter=3/4} G C'] }),
      () => undefined,
    )
    const bars = barsOf(store.getState().draft)
    expect(
      [0, 1, 2, 3].map((bar) => tempoHere(store.getState(), (bars[bar]?.start ?? 0) + 10)),
    ).toEqual([
      { mark: MUSIC.tempo, unit: '4' },
      { mark: 120, unit: '4' },
      { mark: 120, unit: '4' },
      { mark: 120, unit: '4' },
    ])
  })

  it('counts a tempo in the beat of the song’s meter', () => {
    const music: PieceMusic = { ...MUSIC, meter: '6/8' }
    const store = createEditorStore(readDraft(music), () => undefined)
    const at = barsOf(store.getState().draft)[4]?.start ?? 0
    expect(tempoHere(store.getState(), 0)).toEqual({ mark: 80, unit: '4.' })
    expect(tempoHere(store.getState(), at)).toEqual({ mark: 80, unit: '4.' })
  })
})
