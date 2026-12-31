import { chordPlayed, type Midi } from '@piano/music'
import { stepOf } from './caret-moves'
import { setChord } from './chords'
import { commit } from './history'
import { barAt, keyAt, totalTicks } from '@/entities/piece'
import { addToChord, insertNotes, repitchNotes, writeNotes } from './notes'
import { withRatio } from './ratios'
import { insertReach, type EditorState, type Struck } from './state'

export const STRUCK_TOGETHER_MS = 100

export function keyWaiting(
  state: EditorState,
  key: Midi,
  time: number,
  together = STRUCK_TOGETHER_MS,
): EditorState {
  const gathering = state.waiting.length > 0 && time - state.waitingSince <= together
  if (!gathering) return { ...state, waiting: [key], waitingSince: time, struck: null }
  return state.waiting.includes(key)
    ? state
    : { ...state, waiting: [...state.waiting, key], struck: null }
}

export function keyPlayed(
  state: EditorState,
  key: Midi,
  time: number,
  together = STRUCK_TOGETHER_MS,
): EditorState {
  const { draft, layer, caret, struck } = state
  const joining =
    struck !== null &&
    struck.layer === layer &&
    time - struck.time <= together &&
    (layer === 'chords' ? struck.at === caret || struck.written : true)
  if (layer === 'chords') {
    const at = joining ? struck.at : caret
    const keys = joining ? [...struck.keys, key] : [key]
    const chord = chordPlayed(keys, keyAt(draft, at))
    const before = joining && struck.written
    const nextStruck: Struck = {
      at,
      time: joining ? struck.time : time,
      keys,
      layer,
      written: before || chord !== undefined,
    }
    if (!chord) return { ...state, struck: nextStruck }
    const bar = barAt(draft, at)
    return commit(
      state,
      setChord(draft, bar.index, at - bar.start, chord),
      { struck: nextStruck, caret: Math.min(at + stepOf(state), totalTicks(draft)) },
      before,
    )
  }
  const ticks = stepOf(state)
  if (state.mode === 'chord') {
    return commit(state, addToChord(draft, layer, caret, key, ticks), { struck: null })
  }
  if (joining) {
    return commit(
      state,
      addToChord(draft, layer, struck.at, key, ticks),
      { struck: { ...struck, keys: [...struck.keys, key] } },
      true,
    )
  }
  if (state.mode === 'pitches') {
    const result = repitchNotes(draft, layer, caret, [key])
    if (!result) return { ...state, struck: null }
    return commit(state, result.draft, {
      caret: result.end,
      struck: { at: result.at, time, keys: [key], layer, written: true },
    })
  }
  const result = state.insert
    ? insertNotes(draft, layer, caret, [key], ticks, insertReach(state))
    : writeNotes(draft, layer, caret, [key], ticks)
  return commit(state, withRatio(result.draft, layer, [caret], state.value), {
    caret: result.end,
    struck: { at: caret, time, keys: [key], layer, written: true },
  })
}
