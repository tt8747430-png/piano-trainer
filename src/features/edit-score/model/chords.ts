import {
  chordSymbol,
  keyScale,
  scaleChordAt,
  type Chord,
  type ChordLook,
  type Key,
  type Tick,
} from '@/shared/lib/music'
import type { Draft, DraftChord } from './draft'
import { withBar } from './notes'
import { barAt, barsOf, keyAt } from './timeline'

export const setChord = (draft: Draft, index: number, from: Tick, chord: Chord): Draft =>
  withBar(draft, index, (bar) => {
    if (from < 0 || from >= bar.ticks) return bar
    const at = bar.chords.length === 0 ? 0 : from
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
    const kept = bar.chords.filter((chord) => chord.at !== at)
    return { ...bar, chords: kept.map((chord, i) => (i === 0 ? { ...chord, at: 0 } : chord)) }
  })
  return changed ? next : draft
}

export function movedChord(
  draft: Draft,
  from: Tick,
  to: Tick,
): { readonly draft: Draft; readonly at: Tick } | null {
  const source = barAt(draft, from)
  const moving = source.bar.chords.find((placed) => placed.at === from - source.start)
  if (!moving || from === to) return null
  const lifted = deleteChord(draft, source.index, moving.at)
  const target = barAt(lifted, to)
  const at = target.bar.chords.length === 0 ? target.start : to
  if (at === from) return null
  const placed = setChord(lifted, target.index, at - target.start, moving.chord)
  return { draft: lookedAs(placed, target.index, at - target.start, moving.look), at }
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

export function keyChords(key: Key): Chord[] {
  const triads = DEGREES.map((degree) => scaleChordAt(key.tonic, keyScale(key), degree, 3))
  const sevenths = DEGREES.map((degree) =>
    scaleChordAt(key.tonic, key.minor && degree === 4 ? 'harmonic' : keyScale(key), degree, 4),
  )
  return [...triads, ...sevenths]
}

const comparable = (symbol: string) =>
  symbol.trim().replaceAll('♯', '#').replaceAll('♭', 'b').toLowerCase()

export function chordSuggestions(draft: Draft, tick: Tick, typed: string): Chord[] {
  const song = barsOf(draft).flatMap(({ bar }) => bar.chords.map((placed) => placed.chord))
  const offered = new Map<string, Chord>()
  for (const chord of [...keyChords(keyAt(draft, tick)), ...song])
    if (!offered.has(chordSymbol(chord))) offered.set(chordSymbol(chord), chord)
  const start = comparable(typed)
  return [...offered].filter(([symbol]) => comparable(symbol).startsWith(start)).map(([, c]) => c)
}

const chordTicks = (draft: Draft): Tick[] =>
  barsOf(draft).flatMap(({ bar, start }) => bar.chords.map((placed) => start + placed.at))

export function movesChordAlone(draft: Draft, from: Tick, to: Tick): boolean {
  const moved = movedChord(draft, from, to)
  if (!moved || moved.at !== to) return false
  const others = chordTicks(draft).filter((tick) => tick !== from)
  const after = chordTicks(moved.draft).filter((tick) => tick !== to)
  return others.length === after.length && others.every((tick, at) => tick === after[at])
}
