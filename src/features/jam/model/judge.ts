import { pitchClass, pitchClassOf, spellChord, type Midi } from '@piano/music'
import type { JamChord } from './pool'

export type JamMark = 'onTime' | 'early' | 'late' | 'wrong' | 'again' | 'missed'

export interface Struck {
  readonly midi: Midi
  readonly at: number
}

export interface JamBar {
  readonly asked: JamChord | null
  readonly played: JamChord | null
  readonly mark: JamMark
  readonly by?: number
}

export interface BarToJudge {
  readonly asked: JamChord | null
  readonly pool: readonly JamChord[]
  readonly previous: number | null
  readonly notes: readonly Struck[]
  readonly downbeat: number
  readonly tempo: number
  readonly onBeat: number
}

export const isRight = (mark: JamMark): boolean =>
  mark === 'onTime' || mark === 'early' || mark === 'late'

export function chordStruck(chord: JamChord, keys: readonly Midi[]): boolean {
  const tones = spellChord(chord.root, chord.quality)
  const struck = new Set(keys.map((key) => pitchClass(key)))
  const fifthOptional = tones.length > 3
  const needed = tones.filter((tone) => !(fifthOptional && tone.role === '5th'))
  const allowed = new Set(tones.map((tone) => tone.pitchClass))
  return (
    struck.size > 0 &&
    [...struck].every((each) => allowed.has(each)) &&
    needed.every((tone) => struck.has(tone.pitchClass))
  )
}

export function chordOfKeys(
  pool: readonly JamChord[],
  keys: readonly Midi[],
  previous: number | null = null,
): JamChord | null {
  if (keys.length === 0) return null
  const lowest = pitchClass(Math.min(...keys))
  const unlikely = (chord: JamChord) => [
    -spellChord(chord.root, chord.quality).length,
    pitchClassOf(chord.root) === lowest ? 0 : 1,
    chord.degree === previous ? 1 : 0,
    chord.degree,
  ]
  const found = pool
    .filter((chord) => chordStruck(chord, keys))
    .map((chord) => ({ chord, order: unlikely(chord) }))
    .toSorted((a, b) => {
      const differs = a.order.findIndex((each, at) => each !== b.order[at])
      return (a.order[differs] ?? 0) - (b.order[differs] ?? 0)
    })
  return found[0]?.chord ?? null
}

export const strikeReach = (tempo: number): number => 30 / tempo

function inBar(notes: readonly Struck[], downbeat: number, tempo: number): Struck[] {
  const reach = strikeReach(tempo)
  return notes.filter((note) => note.at >= downbeat - reach && note.at < downbeat + reach)
}

function timingOf(by: number, onBeat: number): JamMark {
  if (Math.abs(by) <= onBeat) return 'onTime'
  return by < 0 ? 'early' : 'late'
}

export function judgeBar({
  asked,
  pool,
  previous,
  notes,
  downbeat,
  tempo,
  onBeat,
}: BarToJudge): JamBar {
  const struck = inBar(notes, downbeat, tempo)
  const first = struck.reduce<number | null>(
    (earliest, note) => (earliest === null || note.at < earliest ? note.at : earliest),
    null,
  )
  if (first === null) return { asked, played: null, mark: 'missed' }
  const keys = struck.map((note) => note.midi)
  const by = Math.round((first - downbeat) * 1000)
  const played = chordOfKeys(pool, keys, previous)
  if (asked) {
    return chordStruck(asked, keys)
      ? { asked, played: asked, mark: timingOf(by, onBeat), by }
      : { asked, played, mark: 'wrong' }
  }
  if (!played) return { asked, played: null, mark: 'wrong' }
  if (played.degree === previous) return { asked, played, mark: 'again' }
  return { asked, played, mark: timingOf(by, onBeat), by }
}
