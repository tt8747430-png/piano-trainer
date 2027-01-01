import {
  chordSymbol,
  keyScale,
  scaleChordAt,
  type Chord,
  type ChordLook,
  type Key,
  type Tick,
} from '@piano/music'
import { type Draft, type DraftChord, barAt, barsOf, keyAt } from '@/entities/piece'
import { chordRef } from '@piano/music/notation'
import { placesCarried } from './layout-places'
import { withBar } from './notes'
import { CONCERT_PITCH, type WrittenPitch } from './written-pitch'

export const setChord = (draft: Draft, index: number, at: Tick, chord: Chord): Draft =>
  withBar(draft, index, (bar) => {
    if (at < 0 || at >= bar.ticks) return bar
    const there = bar.chords.find((placed) => placed.at === at)
    if (there && chordSymbol(there.chord) === chordSymbol(chord)) return bar
    const method = there?.method ?? bar.chords[0]?.method
    const look = there?.look
    const placed: DraftChord = {
      at,
      chord,
      ...(method ? { method } : {}),
      ...(look ? { look } : {}),
    }
    return {
      ...bar,
      chords: [...bar.chords.filter((other) => other.at !== at), placed].sort(
        (a, b) => a.at - b.at,
      ),
    }
  })

export function deleteChord(draft: Draft, index: number, at: Tick): Draft {
  let changed = false
  const next = withBar(draft, index, (bar) => {
    if (!bar.chords.some((chord) => chord.at === at)) return bar
    changed = true
    return { ...bar, chords: bar.chords.filter((chord) => chord.at !== at) }
  })
  return changed ? next : draft
}

export function movedChord(draft: Draft, from: Tick, to: Tick): Draft | null {
  const source = barAt(draft, from)
  const moving = source.bar.chords.find((placed) => placed.at === from - source.start)
  if (!moving || from === to) return null
  const lifted = deleteChord(draft, source.index, moving.at)
  const target = barAt(lifted, to)
  const placed = setChord(lifted, target.index, to - target.start, moving.chord)
  const landed = withBar(placed, target.index, (bar) => ({
    ...bar,
    chords: bar.chords.map((each) =>
      each.at === to - target.start ? { ...moving, at: each.at } : each,
    ),
  }))
  return placesCarried(landed, chordRef(from), chordRef(to))
}

const lookedAs = (draft: Draft, index: number, at: Tick, look: ChordLook | undefined): Draft =>
  withBar(draft, index, (bar) => {
    const there = bar.chords.find((placed) => placed.at === at)
    if (!there || there.look === look) return bar
    const { look: _was, ...plain } = there
    const looked: DraftChord = look ? { ...plain, look } : plain
    return { ...bar, chords: bar.chords.map((placed) => (placed === there ? looked : placed)) }
  })

export function chordLookToggled(draft: Draft, index: number, at: Tick, look: ChordLook): Draft {
  const there = barsOf(draft)[index]?.bar.chords.find((placed) => placed.at === at)
  return there ? lookedAs(draft, index, at, there.look === look ? undefined : look) : draft
}

const DEGREES = [0, 1, 2, 3, 4, 5, 6] as const

function keyChords(key: Key): Chord[] {
  const triads = DEGREES.map((degree) => scaleChordAt(key.tonic, keyScale(key), degree, 3))
  const sevenths = DEGREES.map((degree) =>
    scaleChordAt(key.tonic, key.minor && degree === 4 ? 'harmonic' : keyScale(key), degree, 4),
  )
  return [...triads, ...sevenths]
}

const comparable = (symbol: string) =>
  symbol.trim().replaceAll('♯', '#').replaceAll('♭', 'b').toLowerCase()

export function chordSuggestions(
  draft: Draft,
  tick: Tick,
  typed: string,
  { chordOf }: Pick<WrittenPitch, 'chordOf'> = CONCERT_PITCH,
): Chord[] {
  const song = barsOf(draft).flatMap(({ bar }) => bar.chords.map((placed) => placed.chord))
  const offered = new Map<string, Chord>()
  for (const chord of [...keyChords(keyAt(draft, tick)), ...song].map(chordOf))
    if (!offered.has(chordSymbol(chord))) offered.set(chordSymbol(chord), chord)
  const start = comparable(typed)
  return [...offered].filter(([symbol]) => comparable(symbol).startsWith(start)).map(([, c]) => c)
}

const chordTicks = (draft: Draft): Tick[] =>
  barsOf(draft).flatMap(({ bar, start }) => bar.chords.map((placed) => start + placed.at))

export function movesChordAlone(draft: Draft, from: Tick, to: Tick): boolean {
  const moved = movedChord(draft, from, to)
  if (!moved) return false
  const others = chordTicks(draft).filter((tick) => tick !== from)
  const after = chordTicks(moved).filter((tick) => tick !== to)
  return others.length === after.length && others.every((tick, at) => tick === after[at])
}
