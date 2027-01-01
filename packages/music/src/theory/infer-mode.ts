import { pitchClass } from './pitch'

interface SoundedNote {
  readonly midi: number
  readonly startTick: number
}

const lowestIn = (notes: readonly SoundedNote[], from: number, to: number): number | undefined => {
  const inside = notes.filter((note) => note.startTick >= from && note.startTick < to)
  return inside.length > 0 ? Math.min(...inside.map((note) => note.midi)) % 12 : undefined
}

const majorTonic = (fifths: number): number => pitchClass(fifths * 7)

const NATURALS: Readonly<Record<string, number>> = {
  c: 0,
  d: 2,
  e: 4,
  f: 5,
  g: 7,
  a: 9,
  b: 11,
  h: 11,
  до: 0,
  ре: 2,
  ми: 4,
  фа: 5,
  соль: 7,
  ля: 9,
  си: 11,
}
const NAMED_MINOR =
  /(?<!\p{L})([a-h]|до|ре|ми|фа|соль|ля|си)(?:[\s-]*(sharp|flat|диез|бемоль|[#♯b♭])|(is|es|s))?[\s-]*(minor|moll|минор)/u

function minorNamed(title: string): number | undefined {
  const [, letter = '', sign, ending, minor] = NAMED_MINOR.exec(title.toLowerCase()) ?? []
  const natural = NATURALS[letter]
  if (natural === undefined) return undefined
  if (minor === 'moll' && letter === 'b') return 10
  const raised =
    ending === 'is' || (sign !== undefined && ['sharp', 'диез', '#', '♯'].includes(sign))
  const lowered = !raised && (sign ?? ending) !== undefined
  return pitchClass(natural + (raised ? 1 : lowered ? -1 : 0))
}

export function minorByTitle(
  fifths: number,
  title: string,
  { notes, lastBarStart }: { notes: readonly SoundedNote[]; lastBarStart: number },
): boolean {
  const minor = (majorTonic(fifths) + 9) % 12
  return (
    minorNamed(title) === minor && lowestIn(notes, lastBarStart, Number.POSITIVE_INFINITY) === minor
  )
}

export function inferMinor(
  fifths: number,
  notes: readonly SoundedNote[],
  {
    firstBarEnd,
    lastBarStart,
    title,
  }: { firstBarEnd: number; lastBarStart: number; title?: string | undefined },
): boolean {
  const major = majorTonic(fifths)
  const minor = (major + 9) % 12
  const last = lowestIn(notes, lastBarStart, Number.POSITIVE_INFINITY)
  const named = title?.toLowerCase() ?? ''
  const namedMinor = minorNamed(named)
  if (namedMinor === minor) return last !== major
  if (namedMinor === undefined && /\bminor\b|moll\b|минор/u.test(named)) return true
  if (/\bmajor\b|dur\b|мажор/u.test(named)) return false
  const fifth = (minor + 7) % 12
  const leading = (minor + 11) % 12
  const first = lowestIn(notes, 0, firstBarEnd)
  if (last === major) return false
  const signs = [
    first === minor || first === fifth,
    last === minor,
    notes.some((note) => note.midi % 12 === leading),
  ]
  return signs.filter(Boolean).length >= 2
}
