import { describe, expect, it } from 'vitest'
import { midi, NOTE_VOICES, TICKS_PER_BEAT } from '@/shared/lib/music'
import { draftOf } from '../testing/test-draft'
import { voiceStep } from './chord-note'
import { reduce } from './editor'
import { filteredNotes } from './notes'
import { initialEditor, type EditorAction, type EditorState } from './state'
import { exchangeVoices, nextVoice } from './voices'

const B = TICKS_PER_BEAT
const FOUR = 'C5/4 v2:A4/4@1 v3:F4/4@1 v4:D4/4@1 | r/4'

const run = (state: EditorState, ...actions: EditorAction[]) => actions.reduce(reduce, state)
const piano = (rh: string) =>
  run(initialEditor(draftOf({ hands: { rh, lh: 'r/4 | r/4' } })), {
    type: 'layer',
    layer: 'rh',
  })
const voicesOf = (state: EditorState) => state.draft.hands.rh.map((n) => [n.midi, n.voice])

describe('the voice key, Dorico’s V and Shift+V in one', () => {
  it('goes from voice 1 to voice 2 and back while voice 2 holds nothing', () => {
    const once = run(piano('C5/4 | r/4'), { type: 'voice' })
    expect(once.voice).toBe(2)
    expect(run(once, { type: 'voice' }).voice).toBe(1)
  })

  it('offers one voice past the last written, up to voice 4, then comes back to voice 1', () => {
    expect(nextVoice([], 1)).toBe(2)
    const second = run(
      piano('C5/4 | r/4'),
      { type: 'voice' },
      { type: 'place', tick: 0, layer: 'rh' },
    )
    const written = run(second, { type: 'key', key: midi(57), time: 0 })
    expect(voicesOf(written)).toEqual([
      [57, 2],
      [72, undefined],
    ])
    const third = run(written, { type: 'voice' })
    expect(third.voice).toBe(3)
    expect(run(third, { type: 'voice' }).voice).toBe(1)
    const all = piano(FOUR)
    expect(NOTE_VOICES.map((voice) => run({ ...all, voice }, { type: 'voice' }).voice)).toEqual([
      2, 3, 4, 1,
    ])
  })

  it('writes a note into voice 3 without touching the others at its beat', () => {
    const third = run({ ...piano(FOUR), voice: 3 }, { type: 'place', tick: 2 * B, layer: 'rh' })
    const written = run(third, { type: 'key', key: midi(67), time: 0 })
    expect(
      written.draft.hands.rh.filter((n) => n.voice === 3).map((n) => [n.midi, n.startTick]),
    ).toEqual([
      [65, 0],
      [67, 2 * B],
    ])
    expect(written.draft.hands.rh.filter((n) => n.voice !== 3)).toEqual(
      piano(FOUR).draft.hands.rh.filter((n) => n.voice !== 3),
    )
  })
})

describe('Exchange voices', () => {
  it('swaps voices 1 and 2 and voices 3 and 4 in the chosen bars, as Dorico', () => {
    const exchanged = exchangeVoices(piano(FOUR).draft, 'rh', { from: 0, to: 0 })
    expect(exchanged.hands.rh.map((n) => [n.midi, n.voice ?? 1])).toEqual([
      [62, 3],
      [65, 4],
      [69, 1],
      [72, 2],
    ])
  })

  it('moves voice 1 to voice 2 beside a lone voice 3 gone to voice 4, and leaves a bar of one voice as it was', () => {
    const lone = piano('C5/4 v3:F4/4@1 | r/4').draft
    expect(exchangeVoices(lone, 'rh', { from: 0, to: 0 }).hands.rh.map((n) => n.voice)).toEqual([
      4, 2,
    ])
    const one = piano('C5/4 | r/4').draft
    expect(exchangeVoices(one, 'rh', { from: 0, to: 0 })).toBe(one)
  })
})

describe('⌥⇧ ↑ ↓ to the voice above or below', () => {
  it('steps down through voices 2, 3 and 4 and back up, its foot or top note chosen', () => {
    const two = voiceStep(piano(FOUR), -1)
    expect(two.voice).toBe(2)
    const three = voiceStep(two, -1)
    expect(three.voice).toBe(3)
    expect(voiceStep(voiceStep(three, -1), -1).voice).toBe(4)
    expect(voiceStep(three, 1).voice).toBe(2)
  })

  it('skips a voice that holds nothing, and stays at voice 1 going up', () => {
    const state = piano('C5/4 v3:F4/4@1 | r/4')
    expect(voiceStep(state, -1).voice).toBe(3)
    expect(voiceStep(state, 1)).toBe(state)
  })
})

describe('choosing one voice’s notes', () => {
  it('keeps voice 3’s or voice 4’s notes alone', () => {
    const notes = piano(FOUR).draft.hands.rh
    expect(filteredNotes(notes, 'voice3').picked).toEqual([{ at: 0, key: 65 }])
    expect(filteredNotes(notes, 'voice4').picked).toEqual([{ at: 0, key: 62 }])
    expect(filteredNotes(notes, 'voice1').picked).toEqual([{ at: 0, key: 72 }])
  })
})
