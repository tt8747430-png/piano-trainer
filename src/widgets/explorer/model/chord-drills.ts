import {
  isTableQuality,
  LETTERS,
  chordSymbol,
  keyParam,
  numeralOf,
  numeralsParam,
  pitchClass,
  pitchClassOf,
  printedNote,
  printedSymbol,
  qualityRootSpelling,
  sameNote,
  scaleChordAt,
  spellChord,
  type Chord,
  type ChordQuality,
  type Key,
  type KeyParam,
  type ScaleKind,
  type SpelledNote,
} from '@/shared/lib/music'

export interface ChordDrill {
  readonly numerals: string
  readonly key: KeyParam
  readonly line: string
}

const HOME: Partial<Record<ChordQuality, readonly [ScaleKind, number]>> = {
  maj: ['major', 0],
  min: ['major', 1],
  dim: ['major', 6],
  maj7: ['major', 0],
  m7: ['major', 1],
  d7: ['major', 4],
  hd: ['major', 6],
  o7: ['harmonic', 6],
}
const UP_AND_BACK = [0, 1, 2, 3, 4, 5, 6, 7, 6, 5, 4, 3, 2, 1, 0]
const SHUFFLE = [2, 0, 3, 1, 4, 6, 5, 7]
const ACCIDENTALS = [0, -1, 1] as const

const symbolOf = (chord: Chord): string => printedSymbol(chordSymbol(chord))
const inKey = (chords: readonly Chord[], key: Key): ChordDrill | null => {
  const numerals = chords.map((chord) => numeralOf(chord, key))
  if (numerals.some((numeral) => numeral === null)) return null
  return {
    numerals: numeralsParam(numerals.filter((numeral) => numeral !== null)),
    key: keyParam(key),
    line: '',
  }
}
const lined = (drill: ChordDrill | null, line: string): ChordDrill | null =>
  drill ? { ...drill, line } : null

export interface OverTheRootWords {
  readonly hands: (left: string, right: string) => string
  readonly next: (line: string, left: string) => string
}

const overTheRoot = (chord: Chord, words: OverTheRootWords): string => {
  const names = spellChord(chord.root, chord.quality).map((tone) => printedNote(tone.note))
  return words.hands(names[0] ?? '', names.join(' '))
}

export function diatonically(chord: Chord): (ChordDrill & { readonly home: Key }) | null {
  const home = isTableQuality(chord.quality) ? HOME[chord.quality] : undefined
  if (!home) return null
  const [kind, degree] = home
  const size = spellChord(chord.root, chord.quality).length > 3 ? 4 : 3
  const tonic = LETTERS.flatMap((letter) =>
    ACCIDENTALS.map((accidental): SpelledNote => ({ letter, accidental })),
  ).find((each) => {
    const own = scaleChordAt(each, kind, degree, size)
    return sameNote(own.root, chord.root) && own.quality === chord.quality
  })
  if (!tonic) return null
  const key: Key = { tonic, minor: kind !== 'major' }
  const chords = UP_AND_BACK.map((step) => scaleChordAt(tonic, kind, (degree + step) % 7, size))
  const drill = inKey(chords, key)
  if (!drill) return null
  return { ...drill, home: key, line: `${chords.slice(0, 4).map(symbolOf).join(' · ')} …` }
}

export function overTheRootDrill(
  chords: readonly Chord[],
  key: Key,
  words: OverTheRootWords,
): ChordDrill | null {
  const [first, second] = chords
  if (!first) return null
  const line = second
    ? words.next(overTheRoot(first, words), printedNote(second.root))
    : overTheRoot(first, words)
  return lined(inKey(chords.length > 1 ? chords : [first, first, first, first], key), line)
}

export function shuffled(chords: readonly Chord[], key: Key): ChordDrill | null {
  const order = SHUFFLE.filter((at) => at < chords.length).flatMap((at) => chords[at] ?? [])
  return lined(inKey(order, key), `${order.map(symbolOf).join(' · ')} …`)
}

export function walkedLine(chords: readonly Chord[], semitones: number): string {
  const moved = chords.map((chord) => ({
    root: qualityRootSpelling(pitchClass(pitchClassOf(chord.root) + semitones), chord.quality),
    quality: chord.quality,
  }))
  return `${chords.map(symbolOf).join(' ')} · ${moved.map(symbolOf).join(' ')} …`
}

export function chordChanges(chords: readonly Chord[], key: Key): ChordDrill | null {
  const [first] = chords
  if (!first) return null
  return lined(inKey(chords, key), `${[...chords, first].map(symbolOf).join(' · ')} …`)
}
