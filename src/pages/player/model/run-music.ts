import type { RunKey as HistoryKey, RunStep, StaffNote } from '@/entities/progress'
import type { Performance } from '@/shared/lib/arrangement'
import {
  letterIndex,
  pitchClass,
  writtenOctave,
  type ChordRole,
  type Midi,
  type SpelledNote,
} from '@/shared/lib/music'
import type { PracticeView } from '@/widgets/player'

export interface RunKey {
  readonly midi: Midi
  readonly role: ChordRole
  readonly note: SpelledNote
}

export interface RunChord {
  readonly notes: readonly StaffNote[]
  readonly keys: readonly RunKey[]
}

export function runChords(performance: Performance): RunChord[] {
  return performance.chords.map((chord, index) => {
    const voiced =
      chord.hand ??
      performance.notes
        .filter((each) => each.chord === index && each.hand === 'rh' && each.silent !== true)
        .map((each) => each.midi)
    const keys = [...new Set(voiced)]
      .sort((a, b) => a - b)
      .flatMap((key): RunKey[] => {
        const tone = chord.tones.find((each) => each.pitchClass === pitchClass(key))
        return tone ? [{ midi: key, role: tone.role, note: tone.note }] : []
      })
    const notes = keys.map((key) => ({
      step: letterIndex(key.note.letter) + 7 * (writtenOctave(key.midi, key.note) - 4),
      accidental: key.note.accidental,
    }))
    return { notes, keys }
  })
}

export function shownHand<View extends Pick<PracticeView, 'mode' | 'hands'>>(
  performance: Performance,
  view: View,
): View {
  const shown = performance.notes.some((note) => note.hand === 'rh' && note.silent !== true)
  return view.mode === 'wait' && shown ? { ...view, hands: 'rh' } : view
}

export interface RunPlace {
  readonly unit: 'chord' | 'key'
  readonly at: number
  readonly of: number
}

export function runPlace(chord: number, chords: number, keys: number): RunPlace {
  const perKey = Math.round(chords / Math.max(1, keys))
  if (keys <= 1 || perKey <= 1) return { unit: 'chord', at: chord + 1, of: chords }
  return { unit: 'key', at: Math.min(keys, Math.floor(chord / perKey) + 1), of: keys }
}

export function soundingKeys(
  performance: Performance,
  at: number,
): { readonly keys: readonly Midi[]; readonly marked: readonly RunKey[] } {
  const group = performance.beatGroups[at]
  const keys = [
    ...new Set(group?.notes.flatMap((index) => performance.notes[index]?.midi ?? []) ?? []),
  ].sort((a, b) => a - b)
  const chord = group?.chord === undefined ? undefined : performance.chords[group.chord]
  const marked = keys.flatMap((key): RunKey[] => {
    const tone = chord?.tones.find((each) => each.pitchClass === pitchClass(key))
    return tone ? [{ midi: key, role: tone.role, note: tone.note }] : []
  })
  return { keys, marked }
}

function hashOf(text: string): string {
  let hash = 0x811c9dc5
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(36)
}

export function playedKey(pathname: string, search: string): HistoryKey {
  const run = pathname
    .split('/')
    .filter((part) => part !== '' && part !== 'play')
    .join('-')
    .toLowerCase()
    .replaceAll(/[^a-z0-9-]+/g, '-')
  return `play:${run || 'run'}:${hashOf(search)}`
}

export function playedSteps(
  bars: number,
  slips: Readonly<Partial<Record<number, number>>>,
  pauses: Readonly<Partial<Record<number, number>>>,
): RunStep[] {
  return Array.from({ length: bars }, (_, bar): RunStep =>
    (slips[bar] ?? 0) > 0 ? 'slip' : (pauses[bar] ?? 0) > 0 ? 'pause' : 'clean',
  )
}
