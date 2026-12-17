import type { LocalText } from '@/shared/i18n'
import { isOneOf } from '@/shared/lib'
import {
  parseFigure,
  type EventFigure,
  type Figure,
  type FigureEvent,
} from '@/shared/lib/arrangement'

export type RightFigureId = string
export type LeftFigureId = string

export type FigureHand = 'rh' | 'lh'

export const RIGHT_FIGURE_GROUPS = ['chords', 'broken', 'moving', 'tune', 'styles'] as const
export const LEFT_FIGURE_GROUPS = ['held', 'octaves', 'arpeggios', 'lines', 'styles'] as const

export type PatternId = string

export const PATTERN_ROLES = ['song', 'chords'] as const
export type PatternRole = (typeof PATTERN_ROLES)[number]

export const METHOD_CODES = [
  '1',
  '2',
  '3',
  '4',
  '5',
  't1',
  't2',
  't3',
  't4',
  't5',
  '3ch',
  'inv',
  '5.1',
  '5.2',
  '5.3',
  '6u',
  '6d',
  'oct',
  'octs',
  'ch',
] as const
export type MethodCode = (typeof METHOD_CODES)[number]

export interface FigureEntry<F extends Figure> {
  readonly name: LocalText
  readonly figure: F
}

export const isMethodCode = isOneOf(METHOD_CODES)

export function eventFigure(
  events: string,
  options: {
    inThree?: string
    onMajor?: string
    triplets?: boolean
    inCompound?: string
    inCompoundOnMajor?: string
    inSix?: string
  } = {},
): EventFigure {
  const perBeat = options.triplets ? 3 : 4
  const read = (text: string): FigureEvent[] => parseFigure(text, { perBeat })
  const compound = (text: string): FigureEvent[] => parseFigure(text, { perBeat: 6 })
  return {
    kind: 'events',
    events: read(events),
    ...(options.inThree ? { inThree: read(options.inThree) } : {}),
    ...(options.onMajor ? { onMajor: read(options.onMajor) } : {}),
    ...(options.inCompound ? { inCompound: compound(options.inCompound) } : {}),
    ...(options.inCompoundOnMajor
      ? { inCompoundOnMajor: compound(options.inCompoundOnMajor) }
      : {}),
    ...(options.inSix ? { inSix: compound(options.inSix) } : {}),
  }
}
