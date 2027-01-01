import { childrenOf, numberAt, tag, type XmlElement } from './xml'

export interface Transposition {
  readonly steps: number
  readonly semitones: number
}

export const UNTRANSPOSED: Transposition = { steps: 0, semitones: 0 }

const EVERY_STAFF = 'every'

interface StaffShift {
  readonly instrument: Transposition
  readonly written: Transposition
}

export type StaffShifts = ReadonlyMap<number | typeof EVERY_STAFF, StaffShift>

export const shiftedBy = (semitones: number): StaffShifts => {
  const shift = { steps: 0, semitones }
  return new Map([[EVERY_STAFF, { instrument: shift, written: shift }]])
}

const NO_SHIFT: StaffShift = { instrument: UNTRANSPOSED, written: UNTRANSPOSED }

export const shiftOn = (shifts: StaffShifts, staff: number): StaffShift =>
  shifts.get(staff) ?? shifts.get(EVERY_STAFF) ?? NO_SHIFT

export const shiftsAfter = (before: StaffShifts, stated: StaffShifts): StaffShifts =>
  stated.has(EVERY_STAFF) ? stated : new Map([...before, ...stated])

function transpositionOf(element: XmlElement): Transposition {
  const octaves = numberAt(element, 'octave-change') ?? 0
  return {
    steps: (numberAt(element, 'diatonic') ?? 0) + 7 * octaves,
    semitones: (numberAt(element, 'chromatic') ?? 0) + 12 * octaves,
  }
}

export function shiftsIn(attributes: XmlElement, concertScore: boolean): StaffShifts {
  const transposes = childrenOf(attributes, 'transpose')
  const stated =
    transposes.length > 0
      ? transposes.map((element) => ({ element, number: element.attrs.number }))
      : childrenOf(attributes, 'for-part').flatMap((part) =>
          childrenOf(part, 'part-transpose').map((element) => ({
            element,
            number: part.attrs.number,
          })),
        )
  return new Map(
    stated.map(({ element, number }): [number | typeof EVERY_STAFF, StaffShift] => {
      const instrument = transpositionOf(element)
      const sounds = !concertScore || (transposes.length > 0 && instrument.semitones % 12 === 0)
      return [
        number === undefined ? EVERY_STAFF : Number(number),
        { instrument, written: sounds ? instrument : UNTRANSPOSED },
      ]
    }),
  )
}

export const transpositionXml = (steps: string, concertScore: boolean): string =>
  concertScore ? tag('for-part', {}, tag('part-transpose', {}, steps)) : tag('transpose', {}, steps)

export const fifthsMoved = ({ steps, semitones }: Transposition): number =>
  7 * semitones - 12 * steps

export const withinFifths = (fifths: number, least: number, most: number): number =>
  fifths > most ? fifths - 12 : fifths < least ? fifths + 12 : fifths
