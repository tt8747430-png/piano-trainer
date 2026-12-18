import { isRecord } from '@/shared/lib'
import { isLeftFigureId, isRightFigureId } from './figure-book'
import type { LeftFigureId, PatternId, RightFigureId } from './types'
import { isPatternId } from './groups'

export type OwnPatternId = `my-${number}`

export interface OwnPattern {
  readonly id: OwnPatternId
  readonly name: string
  readonly rh: RightFigureId
  readonly lh: LeftFigureId
}

export type PatternRef = PatternId | OwnPatternId

export const OWN_NAME_MAX = 40

const OWN_ID = /^my-[1-9]\d*$/

export const isOwnPatternId = (value: unknown): value is OwnPatternId =>
  typeof value === 'string' && OWN_ID.test(value)

export const isPatternRef = (value: unknown): value is PatternRef =>
  isPatternId(value) || isOwnPatternId(value)

export const ownPatternId = (number: number): OwnPatternId => `my-${number}`

export const learnerNumber = (id: OwnPatternId): number => Number(id.slice(3))

export function keptName(text: string): string | null {
  const name = text.trim()
  return name.length > 0 && name.length <= OWN_NAME_MAX ? name : null
}

export type SharedPattern = Omit<OwnPattern, 'id'>

export function readSharedPattern(body: unknown): SharedPattern | null {
  if (!isRecord(body)) return null
  const { name, rh, lh } = body
  const named = typeof name === 'string' ? keptName(name) : null
  return named && isRightFigureId(rh) && isLeftFigureId(lh) ? { name: named, rh, lh } : null
}
