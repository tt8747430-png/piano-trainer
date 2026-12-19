import {
  MIDDLE_C,
  nameChords,
  readChordSymbol,
  type Chord,
  type Key,
  type Midi,
} from '@/shared/lib/music'
import { stepOf } from './caret-moves'
import { setChord } from './chords'
import { commit } from './history'
import { isHandLayer, barAt, keyAt, totalTicks } from '@/entities/piece'
import { addToChord, insertNotes, makeRoom, notesAt, repitchNotes, writeNotes } from './notes'
import { withRatio } from './ratios'
import type { EditorState, Struck } from './state'

const STRUCK_TOGETHER_MS = 100

export function chordOfKeys(keys: readonly Midi[], key: Key): Chord | undefined {
  for (const found of nameChords(
    [...keys].sort((a, b) => a - b),
    key,
  )) {
    const chord = readChordSymbol(found.symbol)
    if (chord) return chord
  }
  return undefined
}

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
  if (state.bothStaves && isHandLayer(layer)) {
    const hand = key >= MIDDLE_C ? 'rh' : 'lh'
    const ticks = stepOf(state)
    if (struck !== null && struck.written && time - struck.time <= together) {
      const first = !struck.keys.some((each) => (each >= MIDDLE_C ? 'rh' : 'lh') === hand)
      const room =
        first && state.insert && state.insertScope === 'voice'
          ? makeRoom(draft, hand, struck.at, ticks)
          : draft
      const there = notesAt(room, hand, struck.at).length > 0
      const next = there
        ? addToChord(room, hand, struck.at, key, ticks)
        : writeNotes(room, hand, struck.at, [key], ticks).draft
      return commit(state, next, { struck: { ...struck, keys: [...struck.keys, key] } }, true)
    }
    const played = keyPlayed({ ...state, layer: hand, bothStaves: false }, key, time, together)
    return { ...played, layer, bothStaves: true }
  }
  const joining =
    struck !== null &&
    struck.layer === layer &&
    time - struck.time <= together &&
    (layer === 'chords' ? struck.at === caret || struck.written : true)
  if (layer === 'chords') {
    const at = joining ? struck.at : caret
    const keys = joining ? [...struck.keys, key] : [key]
    const chord = chordOfKeys(keys, keyAt(draft, at))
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
    ? insertNotes(draft, layer, caret, [key], ticks, state.insertScope)
    : writeNotes(draft, layer, caret, [key], ticks)
  return commit(state, withRatio(result.draft, layer, [caret], state.value), {
    caret: result.end,
    struck: { at: caret, time, keys: [key], layer, written: true },
  })
}
