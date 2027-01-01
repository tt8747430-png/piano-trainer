import { isOneOf } from '@piano/ui/lib'
import { stripSearchParams, type SearchSchemaInput } from '@tanstack/react-router'
import {
  C_MAJOR,
  CHORD_SIZES,
  type Key,
  KEY_WALKS,
  keyParam,
  LEAD_INS,
  numeralsParam,
  parseKey,
  parseNumerals,
  SCALE_KINDS,
  writtenKey,
  HANDS,
} from '@piano/music'

export type Input<S> = Partial<S> & SearchSchemaInput
export type Raw = Readonly<Record<string, unknown>>

const withoutValues = (input: object): Readonly<Record<string, undefined>> =>
  Object.fromEntries(Object.keys(input).map((param) => [param, undefined]))

export function routeSearch<S extends object>(read: (raw: Raw) => S, defaults: Partial<S>) {
  return {
    validateSearch: (input: Input<S>): S => ({ ...withoutValues(input), ...read(input) }),
    search: { middlewares: [stripSearchParams<S>(defaults)] },
  }
}

export const isHands = isOneOf(HANDS)
export const isScaleKind = isOneOf(SCALE_KINDS)
export const isChordSize = isOneOf(CHORD_SIZES)
export const isKeyWalk = isOneOf(KEY_WALKS)
export const isLeadIn = isOneOf(LEAD_INS)

export const C_MAJOR_PARAM = keyParam(C_MAJOR)

export function readKey(raw: unknown): Key | null {
  const read = typeof raw === 'string' ? parseKey(raw) : null
  return read ? writtenKey(read) : null
}

export function readNumerals(raw: unknown, fallback: string): string {
  const numerals = typeof raw === 'string' ? parseNumerals(raw) : null
  return numerals ? numeralsParam(numerals) : fallback
}

export const when = <T>(guard: (value: unknown) => value is T, raw: unknown): T | undefined =>
  guard(raw) ? raw : undefined
