import {
  CHORD_PARTS,
  CHORD_QUALITIES,
  chordBass,
  isTableQuality,
  kindOfParts,
  qualityIntervals,
  qualitySuffix,
  type Accidental,
  type Chord,
  type ChordKind,
  type ChordLook,
  LETTERS,
  type SpelledNote,
  readChordSymbol,
  intervalNumber,
} from '@piano/music'
import { childOf, childrenOf, numberAt, tag, text, textAt, textOf, type XmlElement } from './xml'

interface Degree {
  readonly degree: number
  readonly semitones: number
}

const KINDS: Readonly<Record<string, readonly (readonly [number, number])[]>> = {
  major: [
    [1, 0],
    [3, 4],
    [5, 7],
  ],
  minor: [
    [1, 0],
    [3, 3],
    [5, 7],
  ],
  augmented: [
    [1, 0],
    [3, 4],
    [5, 8],
  ],
  diminished: [
    [1, 0],
    [3, 3],
    [5, 6],
  ],
  dominant: [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 10],
  ],
  'major-seventh': [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 11],
  ],
  'minor-seventh': [
    [1, 0],
    [3, 3],
    [5, 7],
    [7, 10],
  ],
  'diminished-seventh': [
    [1, 0],
    [3, 3],
    [5, 6],
    [7, 9],
  ],
  'augmented-seventh': [
    [1, 0],
    [3, 4],
    [5, 8],
    [7, 10],
  ],
  'half-diminished': [
    [1, 0],
    [3, 3],
    [5, 6],
    [7, 10],
  ],
  'major-minor': [
    [1, 0],
    [3, 3],
    [5, 7],
    [7, 11],
  ],
  'major-sixth': [
    [1, 0],
    [3, 4],
    [5, 7],
    [6, 9],
  ],
  'minor-sixth': [
    [1, 0],
    [3, 3],
    [5, 7],
    [6, 9],
  ],
  'dominant-ninth': [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 10],
    [9, 14],
  ],
  'major-ninth': [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 11],
    [9, 14],
  ],
  'minor-ninth': [
    [1, 0],
    [3, 3],
    [5, 7],
    [7, 10],
    [9, 14],
  ],
  'dominant-11th': [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 10],
    [9, 14],
    [11, 17],
  ],
  'major-11th': [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 11],
    [9, 14],
    [11, 17],
  ],
  'minor-11th': [
    [1, 0],
    [3, 3],
    [5, 7],
    [7, 10],
    [9, 14],
    [11, 17],
  ],
  'dominant-13th': [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 10],
    [9, 14],
    [11, 17],
    [13, 21],
  ],
  'major-13th': [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 11],
    [9, 14],
    [11, 17],
    [13, 21],
  ],
  'minor-13th': [
    [1, 0],
    [3, 3],
    [5, 7],
    [7, 10],
    [9, 14],
    [11, 17],
    [13, 21],
  ],
  Neapolitan: [
    [1, 0],
    [3, 4],
    [5, 7],
  ],
  Tristan: [
    [1, 0],
    [3, 3],
    [5, 6],
    [7, 10],
  ],
  German: [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 10],
  ],
  Italian: [
    [1, 0],
    [3, 4],
    [5, 7],
    [7, 10],
  ],
  French: [
    [1, 0],
    [3, 4],
    [5, 6],
    [7, 10],
  ],
  'suspended-second': [
    [1, 0],
    [2, 2],
    [5, 7],
  ],
  'suspended-fourth': [
    [1, 0],
    [4, 5],
    [5, 7],
  ],
  power: [
    [1, 0],
    [5, 7],
  ],
}

const READ_ONLY_KINDS: ReadonlySet<string> = new Set([
  'Neapolitan',
  'Italian',
  'French',
  'German',
  'Tristan',
])

const ADDED_FROM: Readonly<Record<number, number>> = {
  1: 0,
  2: 2,
  3: 4,
  4: 5,
  5: 7,
  6: 9,
  7: 10,
  9: 14,
  11: 17,
  13: 21,
}

const kindTones = (kind: string): Degree[] | undefined =>
  KINDS[kind]?.map(([degree, semitones]) => ({ degree, semitones }))

const qualityTones = (quality: ChordKind): Degree[] =>
  qualityIntervals(quality).map((interval) => ({
    degree: intervalNumber(interval),
    semitones: interval.semitones,
  }))

const KNOWN_CHORDS: readonly ChordKind[] = [
  ...CHORD_QUALITIES,
  ...CHORD_PARTS.map(kindOfParts).filter((kind) => !isTableQuality(kind)),
]

const sameSemitones = (a: readonly Degree[], b: readonly Degree[]) => {
  const sorted = (tones: readonly Degree[]) =>
    tones.map((tone) => tone.semitones).toSorted((x, y) => x - y)
  const [x, y] = [sorted(a), sorted(b)]
  return x.length === y.length && x.every((semitones, i) => semitones === y[i])
}

interface DegreeChange extends Degree {
  readonly type: 'add' | 'alter' | 'subtract'
}

function kindOf(quality: ChordKind): { kind: string; changes: DegreeChange[] } {
  const tones = qualityTones(quality)
  let best: { kind: string; changes: DegreeChange[] } | undefined
  for (const kind of Object.keys(KINDS)) {
    if (READ_ONLY_KINDS.has(kind)) continue
    const base = kindTones(kind) ?? []
    const changes: DegreeChange[] = []
    const kept = new Set<Degree>()
    for (const tone of tones) {
      const same = base.find((each) => each.semitones === tone.semitones && !kept.has(each))
      if (same && same.degree === tone.degree) {
        kept.add(same)
        continue
      }
      const onDegree = base.find((each) => each.degree === tone.degree && !kept.has(each))
      if (onDegree && !tones.some((other) => other.semitones === onDegree.semitones)) {
        kept.add(onDegree)
        changes.push({
          type: 'alter',
          degree: tone.degree,
          semitones: tone.semitones - onDegree.semitones,
        })
      } else {
        changes.push({
          type: 'add',
          degree: tone.degree,
          semitones: tone.semitones - (ADDED_FROM[tone.degree] ?? 0),
        })
      }
    }
    for (const tone of base)
      if (!kept.has(tone)) changes.push({ type: 'subtract', degree: tone.degree, semitones: 0 })
    if (!best || changes.length < best.changes.length) best = { kind, changes }
  }
  return best ?? { kind: 'major', changes: [] }
}

const ALTER: Readonly<Record<number, Accidental>> = { [-2]: -2, [-1]: -1, 0: 0, 1: 1, 2: 2 }

const alterSign = (accidental: number): string =>
  accidental > 0
    ? '𝄪'.repeat(Math.floor(accidental / 2)) + '♯'.repeat(accidental % 2)
    : '𝄫'.repeat(Math.floor(-accidental / 2)) + '♭'.repeat(-accidental % 2)

const stepAndAlter = (
  prefix: 'root' | 'bass',
  note: SpelledNote,
  shown: { before?: string; after?: string } = {},
) => {
  const signed = shown.after !== undefined
  const step = text(
    `${prefix}-step`,
    note.letter,
    shown.before !== undefined || signed
      ? {
          text: `${shown.before ?? ''}${note.letter}${signed ? alterSign(note.accidental) : ''}${shown.after ?? ''}`,
        }
      : {},
  )
  if (note.accidental === 0) return step
  return step + text(`${prefix}-alter`, note.accidental, signed ? { 'print-object': 'no' } : {})
}

export const NO_CHORD_TEXT = 'N.C.'

export const NO_CHORD_XML = tag(
  'harmony',
  {},
  tag('root', {}, text('root-step', 'C')),
  tag('kind', { text: NO_CHORD_TEXT }, 'none'),
)

export function harmonyXml(chord: Chord, offset = 0, look?: ChordLook): string {
  const { kind, changes } = kindOf(chord.quality)
  const bracketed = look === 'bracketed'
  const closes = bracketed && !chord.bass ? ')' : ''
  return tag(
    'harmony',
    look === 'hidden' ? { 'print-object': 'no' } : {},
    tag('root', {}, stepAndAlter('root', chord.root, bracketed ? { before: '(' } : {})),
    tag('kind', { text: `${qualitySuffix(chord.quality)}${closes}` }, kind),
    chord.bass
      ? tag('bass', {}, stepAndAlter('bass', chord.bass, bracketed ? { after: ')' } : {}))
      : '',
    ...changes.map((change) =>
      tag(
        'degree',
        {},
        text('degree-value', change.degree),
        text('degree-alter', change.semitones),
        text('degree-type', change.type),
      ),
    ),
    offset === 0 ? '' : text('offset', offset),
  )
}

function spelledAt(element: XmlElement, prefix: 'root' | 'bass'): SpelledNote | undefined {
  const step = textAt(element, `${prefix}-step`)?.toUpperCase()
  const letter = LETTERS.find((each) => each === step)
  if (!letter) return undefined
  const accidental = ALTER[Math.round(numberAt(element, `${prefix}-alter`) ?? 0)]
  return accidental === undefined ? undefined : { letter, accidental }
}

export const harmonyLook = (harmony: XmlElement): ChordLook | undefined => {
  if (harmony.attrs['print-object'] === 'no') return 'hidden'
  const root = childOf(harmony, 'root')
  const shown = root && childOf(root, 'root-step')?.attrs.text
  return shown?.startsWith('(') ? 'bracketed' : undefined
}

export function readHarmony(harmony: XmlElement): Chord | undefined {
  const rootElement = childOf(harmony, 'root')
  const root = rootElement && spelledAt(rootElement, 'root')
  const kindElement = childOf(harmony, 'kind')
  const kind = textOf(kindElement)
  if (!root || !kindElement || kind === 'none') return undefined
  let tones = kindTones(kind)
  for (const degree of childrenOf(harmony, 'degree')) {
    if (!tones) break
    const value = numberAt(degree, 'degree-value') ?? 0
    const alter = numberAt(degree, 'degree-alter') ?? 0
    const type = textAt(degree, 'degree-type')
    const at = tones.findIndex((tone) => tone.degree === value)
    if (type === 'add')
      tones = [...tones, { degree: value, semitones: (ADDED_FROM[value] ?? 0) + alter }]
    else if (type === 'subtract') tones = tones.filter((_, i) => i !== at)
    else if (at >= 0) {
      tones = tones.map((tone, i) =>
        i === at ? { ...tone, semitones: tone.semitones + alter } : tone,
      )
    } else tones = undefined
  }
  const spellings = tones ? [tones, tones.filter((tone) => tone.degree !== 11)] : []
  const quality =
    spellings
      .map((each) => KNOWN_CHORDS.find((known) => sameSemitones(qualityTones(known), each)))
      .find((found) => found !== undefined) ??
    (kindElement.attrs.text === undefined
      ? undefined
      : readChordSymbol(`C${kindElement.attrs.text.replace(/\)$/, '')}`)?.quality)
  if (!quality) return undefined
  const bassElement = childOf(harmony, 'bass')
  const bass = bassElement && spelledAt(bassElement, 'bass')
  return bass ? { root, quality, bass: chordBass(root, quality, bass) } : { root, quality }
}
