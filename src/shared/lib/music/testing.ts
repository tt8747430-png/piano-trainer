import { parseChordSymbol } from './chord-symbol'
import type { Chord } from './chord'
import { parseKey, type Key } from './key'
import { parseNoteInOctave } from './note'
import type { Midi } from './pitch'

export function playedKeys(text: string): Midi[] {
  return text.split(' ').map((each) => {
    const read = parseNoteInOctave(each)
    if (!read) throw new Error(`not a note: ${each}`)
    return read.midi
  })
}

export function keyNamed(text: string): Key {
  const key = parseKey(text)
  if (!key) throw new Error(`not a key: ${text}`)
  return key
}

export const chordsNamed = (text: string): Chord[] => text.split(' ').map(parseChordSymbol)
