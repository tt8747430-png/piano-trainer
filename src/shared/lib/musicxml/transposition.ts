import { childAt, childOf, numberAt, tag, type XmlElement } from './xml'

export interface Transposition {
  readonly steps: number
  readonly semitones: number
}

export const UNTRANSPOSED: Transposition = { steps: 0, semitones: 0 }

export function transpositionIn(attributes: XmlElement): Transposition | undefined {
  const element =
    childOf(attributes, 'transpose') ?? childAt(attributes, 'for-part', 'part-transpose')
  if (!element) return undefined
  const octaves = numberAt(element, 'octave-change') ?? 0
  return {
    steps: (numberAt(element, 'diatonic') ?? 0) + 7 * octaves,
    semitones: (numberAt(element, 'chromatic') ?? 0) + 12 * octaves,
  }
}

export function writtenShift(attributes: XmlElement, concertScore: boolean): Transposition {
  if (!concertScore) return transpositionIn(attributes) ?? UNTRANSPOSED
  const written = childOf(attributes, 'transpose') && transpositionIn(attributes)
  return written && written.semitones % 12 === 0 ? written : UNTRANSPOSED
}

export const transpositionXml = (steps: string, concertScore: boolean): string =>
  concertScore ? tag('for-part', {}, tag('part-transpose', {}, steps)) : tag('transpose', {}, steps)

export const fifthsMoved = ({ steps, semitones }: Transposition): number =>
  7 * semitones - 12 * steps

export const withinFifths = (fifths: number, least: number, most: number): number =>
  fifths > most ? fifths - 12 : fifths < least ? fifths + 12 : fifths
