import {
  C_MAJOR,
  isTableQuality,
  isWrittenKey,
  LETTERS,
  keyParam,
  numeralOf,
  numeralsParam,
  pitchClass,
  pitchClassOf,
  qualityRootSpelling,
  sameNote,
  scaleChordAt,
  scaleChords,
  spellChord,
  type Chord,
  type ChordQuality,
  type Key,
  type KeyParam,
  type NoteSpeller,
  type ScaleKind,
  type SpelledNote,
  upAndBack,
  printedChord,
  writtenKey,
} from '@piano/music'

export interface ChordDrill {
  readonly numerals: string
  readonly key: KeyParam
  readonly line: string
}

const HOME_SCALES: readonly ScaleKind[] = ['major', 'harmonic']
const UP_AND_BACK = upAndBack([0, 1, 2, 3, 4, 5, 6, 7])

function homeOf(quality: ChordQuality, size: 3 | 4): readonly [ScaleKind, number] | undefined {
  for (const kind of HOME_SCALES) {
    const degree = scaleChords(C_MAJOR.tonic, kind, size).findIndex(
      (chord) => chord.quality === quality,
    )
    if (degree >= 0) return [kind, degree]
  }
  return undefined
}
const SHUFFLE = [2, 0, 3, 1, 4, 6, 5, 7]
const ACCIDENTALS = [0, -1, 1] as const

const keyOnTonic = (key: Key): Key => {
  const parallel = { ...key, minor: !key.minor }
  return !isWrittenKey(key) && isWrittenKey(parallel) ? parallel : key
}

const inKey = (chords: readonly Chord[], home: Key): ChordDrill | null => {
  const key = keyOnTonic(home)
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
  readonly spell: NoteSpeller
}

const overTheRoot = (chord: Chord, words: OverTheRootWords): string => {
  const names = spellChord(chord.root, chord.quality).map((tone) => words.spell(tone.note))
  return words.hands(names[0] ?? '', names.join(' '))
}

export function diatonically(chord: Chord): (ChordDrill & { readonly home: Key }) | null {
  const size = spellChord(chord.root, chord.quality).length > 3 ? 4 : 3
  const home = isTableQuality(chord.quality) ? homeOf(chord.quality, size) : undefined
  if (!home) return null
  const [kind, degree] = home
  const tonic = LETTERS.flatMap((letter) =>
    ACCIDENTALS.map((accidental): SpelledNote => ({ letter, accidental })),
  ).find((each) => {
    const own = scaleChordAt(each, kind, degree, size)
    return sameNote(own.root, chord.root) && own.quality === chord.quality
  })
  if (!tonic) return null
  const key = writtenKey({ tonic, minor: kind !== 'major' })
  const chords = UP_AND_BACK.map((step) => scaleChordAt(key.tonic, kind, (degree + step) % 7, size))
  const drill = inKey(chords, key)
  if (!drill) return null
  return { ...drill, home: key, line: `${chords.slice(0, 4).map(printedChord).join(' · ')} …` }
}

export function overTheRootDrill(
  chords: readonly Chord[],
  key: Key,
  words: OverTheRootWords,
): ChordDrill | null {
  const [first, second] = chords
  if (!first) return null
  const line = second
    ? words.next(overTheRoot(first, words), words.spell(second.root))
    : overTheRoot(first, words)
  return lined(inKey(chords.length > 1 ? chords : [first, first, first, first], key), line)
}

export function shuffled(chords: readonly Chord[], key: Key): ChordDrill | null {
  const order =
    chords.length === 2
      ? chords.toReversed()
      : SHUFFLE.filter((at) => at < chords.length).flatMap((at) => chords[at] ?? [])
  return lined(inKey(order, key), `${order.map(printedChord).join(' · ')} …`)
}

export function walkedLine(chords: readonly Chord[], semitones: number): string {
  const moved = chords.map((chord) => ({
    root: qualityRootSpelling(pitchClass(pitchClassOf(chord.root) + semitones), chord.quality),
    quality: chord.quality,
  }))
  return `${chords.map(printedChord).join(' ')} · ${moved.map(printedChord).join(' ')} …`
}

export function chordChanges(chords: readonly Chord[], key: Key): ChordDrill | null {
  const [first] = chords
  if (!first) return null
  return lined(inKey(chords, key), `${[...chords, first].map(printedChord).join(' · ')} …`)
}
