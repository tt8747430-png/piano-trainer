import { describe, expect, it } from 'vitest'
import { TICKS_PER_BEAT } from '@piano/music'
import { barsOf, readDraft, writeDraft, type Draft } from '@/entities/piece'
import type { EditorAction } from './state'
import { markBars } from './bar-marks'
import { createEditorStore } from './store'

const song = (rh: string): Draft => {
  const bars = rh.split('|').length
  return readDraft({
    key: 'C',
    meter: '4/4',
    tempo: 80,
    pattern: 'r1',
    lines: [`{verse} ${Array.from({ length: bars }, () => '_').join(' ')}`],
    hands: { rh, lh: Array.from({ length: bars }, () => 'r/4').join(' | ') },
  })
}
const at = (beat: number, layer: 'rh' | 'lh' = 'rh'): EditorAction => ({
  type: 'place',
  tick: beat * TICKS_PER_BEAT,
  layer,
})
const edited = (draft: Draft, ...actions: readonly EditorAction[]) => {
  const store = createEditorStore(draft, () => undefined)
  for (const action of actions) store.dispatch(action)
  return store.getState().draft
}
const signs = (draft: Draft) =>
  barsOf(draft).map(({ bar }) => bar.multiRest ?? (bar.barRepeat ? `%${bar.barRepeat}` : 0))
const notes = (draft: Draft) => writeDraft(draft).hands?.rh

describe('a bar repeat shows what stands before it, as in Dorico', () => {
  const twice = markBars(song('C5/2 E5/2 | r/4 | r/4 | G5/4'), { from: 1, to: 2 }, 'barRepeat1')
  const SIGNS = [0, '%1', '%1', 0]

  it('every repeat follows a change in the bar it repeats', () => {
    const next = edited(twice, at(0), { type: 'delete' })
    expect(notes(next)).toBe('r/2 E5/2 | r/2 E5/2 | r/2 E5/2 | G5/4')
    expect(signs(next)).toEqual(SIGNS)
  })

  it('keeps the words sung to the repeated bar', () => {
    const verse = edited(twice, at(4), { type: 'syllable', verse: 0, text: 'la' })
    expect(signs(verse)).toEqual(SIGNS)
    const next = edited(verse, at(2), { type: 'delete' })
    expect(next.hands.rh.map((n) => n.lyrics?.[0]?.text)).toEqual([
      undefined,
      'la',
      undefined,
      undefined,
    ])
  })

  it('is written out where its own music changes, and the next one repeats that bar', () => {
    const next = edited(twice, at(4), { type: 'delete' })
    expect(notes(next)).toBe('C5/2 E5/2 | r/2 E5/2 | r/2 E5/2 | G5/4')
    expect(signs(next)).toEqual([0, 0, '%1', 0])
  })

  it('is written out when a bar is put in before it', () => {
    const next = edited(twice, at(4), { type: 'insertBars', count: 1, place: 'before' })
    expect(signs(next)).toEqual([0, 0, 0, '%1', 0])
  })

  it('is left alone by a change somewhere else', () => {
    expect(signs(edited(twice, at(12), { type: 'delete' }))).toEqual(SIGNS)
  })
})

describe('a multi-bar rest leaves out a bar that gets music', () => {
  const rested = markBars(song('C5/4 | r/4 | r/4 | r/4 | r/4'), { from: 1, to: 4 }, 'multiRest')

  it('and goes on after it', () => {
    const typed = edited(rested, at(8), { type: 'pitch', letter: 'C', toward: 'near' })
    expect(typed.hands.rh).toHaveLength(2)
    expect(signs(typed)).toEqual([0, 0, 0, 2, 0])
  })
})
