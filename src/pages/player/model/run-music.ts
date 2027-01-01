import type { StaffStep } from '@piano/music'
import type { RunKey as HistoryKey, RunStep } from '@/entities/progress'
import { playedBy, type Performance } from '@piano/music/arrangement'
import {
  letterIndex,
  pitchClass,
  writtenOctave,
  type ChordRole,
  type Midi,
  type SpelledNote,
} from '@piano/music'
import { practisedHands } from '@/features/playback'
import type { PracticeView } from '@/widgets/player'

interface RunKey {
  readonly midi: Midi
  readonly role: ChordRole
  readonly note: SpelledNote
}

export interface RunChord {
  readonly symbol: string
  readonly notes: readonly StaffStep[]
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
    return { symbol: chord.symbol, notes, keys }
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
  readonly name?: string
  readonly at: number
  readonly of: number
}

export function runPlace(chord: number, chords: number, keys: number): RunPlace {
  const perKey = Math.round(chords / Math.max(1, keys))
  if (keys <= 1 || perKey <= 1) return { unit: 'chord', at: chord + 1, of: chords }
  return { unit: 'key', at: Math.min(keys, Math.floor(chord / perKey) + 1), of: keys }
}

function hashOf(text: string): string {
  let hash = 0x811c9dc5
  for (const char of text) {
    hash ^= char.codePointAt(0) ?? 0
    hash = Math.imul(hash, 0x01000193) >>> 0
  }
  return hash.toString(36)
}

export function atAnyTempoOrPiece(search: string): string {
  const kept = search
    .replace(/^\?/, '')
    .split('&')
    .filter((param) => param !== '' && !/^(tempo|piece)=/.test(param))
  return kept.length > 0 ? `?${kept.join('&')}` : ''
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

export function unplayedBars(
  performance: Performance,
  hands: PracticeView['hands'],
  played: (bar: number) => boolean,
): readonly number[] {
  const practised = practisedHands(hands)
  const sounding = new Set(
    performance.beatGroups
      .filter(({ notes }) =>
        notes.some((index) => {
          const note = performance.notes[index]
          return note !== undefined && practised[playedBy(note)]
        }),
      )
      .map(({ bar }) => bar),
  )
  const left = performance.bars.flatMap((_, bar) => (played(bar) ? [] : [bar]))
  return left.some((bar) => sounding.has(bar)) ? left : []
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
