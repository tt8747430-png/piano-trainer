import { FINGERS, type Finger } from './fingering'
import { TICKS_PER_BEAT, type Tick } from './time'

export const FINGER_LOOKS = ['ring', 'underline'] as const
export type FingerLook = (typeof FINGER_LOOKS)[number]

export const SUBSTITUTION_DELAYS: readonly Tick[] = [
  0.25, 0.5, 0.75, 1, 1.5, 2, 2.5, 3, 4, 5, 6, 7, 8,
].map((beats) => beats * TICKS_PER_BEAT)

export interface FingerMarks {
  readonly fingerRun?: readonly Finger[]
  readonly fingerTo?: Finger
  readonly fingerToAfter?: Tick
  readonly fingerOther?: Finger
  readonly fingerEditorial?: true
  readonly fingerCautionary?: true
  readonly fingerLook?: FingerLook
}

export interface WrittenFinger {
  readonly finger: Finger
  readonly marks: Omit<FingerMarks, 'fingerToAfter' | 'fingerLook'>
}

const WRITTEN = /^(\[?)(\(?)([1-5]+)(?:[-–]([1-5])?)?(?:\(([1-5])?\)?)?(\)?)(\]?)$/
const NEXT_NOTE = /(?<=[1-5)\]])(?=[1-5[])|(?<=[)\]])(?=\()/

export const fingersIn = (digits: string): Finger[] =>
  [...digits].flatMap((digit) => FINGERS.find((finger) => String(finger) === digit) ?? [])

export const bracketedFinger = (
  said: string,
  { fingerEditorial, fingerCautionary }: FingerMarks = {},
): string => {
  const cautioned = fingerCautionary ? `(${said})` : said
  return fingerEditorial ? `[${cautioned}]` : cautioned
}

export const fingeringText = (finger: Finger, marks: FingerMarks = {}, dash = '-'): string =>
  bracketedFinger(
    `${finger}${(marks.fingerRun ?? []).join('')}${marks.fingerTo ? `${dash}${marks.fingerTo}` : ''}${marks.fingerOther ? `(${marks.fingerOther})` : ''}`,
    marks,
  )

export function readFingering(text: string): WrittenFinger | null {
  const [, square, round, digits = '', to = '', other = '', roundEnd, squareEnd] =
    WRITTEN.exec(text) ?? []
  const [finger, ...run] = fingersIn(digits)
  if (finger === undefined || (squareEnd && !square) || (roundEnd && !round)) return null
  const [swap] = fingersIn(to)
  const [alternative] = fingersIn(other)
  return {
    finger,
    marks: {
      ...(run.length > 0 && { fingerRun: run }),
      ...(swap && { fingerTo: swap }),
      ...(alternative && { fingerOther: alternative }),
      ...(square && { fingerEditorial: true }),
      ...(round && { fingerCautionary: true }),
    },
  }
}

export function readFingerings(text: string, notes: number): WrittenFinger[] | null {
  const words = text.split(/[\s,]+/).filter((word) => /[1-5]/.test(word))
  const each = words.flatMap((word) => word.split(NEXT_NOTE))
  const chosen = notes > 1 && (each.length <= notes || words.length === 1) ? each : words
  if (chosen.length > notes) return null
  const read = chosen.map(readFingering)
  return read.every((fingering) => fingering !== null) ? read : null
}

export function withoutFingerMarks<T extends FingerMarks>(marks: T): Omit<T, keyof FingerMarks> {
  const {
    fingerRun: _run,
    fingerTo: _to,
    fingerToAfter: _after,
    fingerOther: _other,
    fingerEditorial: _editorial,
    fingerCautionary: _cautionary,
    fingerLook: _look,
    ...rest
  } = marks
  return rest
}

export function fingerMarksOf(marks: FingerMarks): FingerMarks {
  const { fingerRun, fingerTo, fingerToAfter, fingerOther, fingerEditorial, fingerCautionary } =
    marks
  return {
    ...(fingerRun && { fingerRun }),
    ...(fingerTo && { fingerTo }),
    ...(fingerTo && fingerToAfter && { fingerToAfter }),
    ...(fingerOther && { fingerOther }),
    ...(fingerEditorial && { fingerEditorial }),
    ...(fingerCautionary && { fingerCautionary }),
    ...(marks.fingerLook && { fingerLook: marks.fingerLook }),
  }
}
