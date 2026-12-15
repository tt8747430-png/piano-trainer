import { chordSymbol } from '@/shared/lib/music'
import { factsOf } from './facts'
import { isPiece, type Entry } from './types'

const symbols = new WeakMap<Entry, readonly string[]>()

export function pieceChords(entry: Entry, count = 4): readonly string[] {
  let known = symbols.get(entry)
  if (!known) {
    known = isPiece(entry) ? factsOf(entry).chords.map(chordSymbol) : []
    symbols.set(entry, known)
  }
  return known.slice(0, count)
}
