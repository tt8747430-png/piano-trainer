import { isRecord } from '@/shared/lib'
import { isLeftFigureId, isRightFigureId } from './figure-book'
import type { PatternDraft } from './patterns'
import { keptName } from './personal/ids'

export type SharedPattern = PatternDraft

export function readSharedPattern(body: unknown): SharedPattern | null {
  if (!isRecord(body)) return null
  const { name, rh, lh } = body
  const named = typeof name === 'string' ? keptName(name) : null
  return named && isRightFigureId(rh) && isLeftFigureId(lh) ? { name: named, rh, lh } : null
}
