import type { LessonBlock } from '@/entities/lesson'
import { isRecord } from '@/shared/lib'
import { sanitiseStyle, type BlockStyle } from '@/shared/lib/style'

const isCarriedBlock = (value: unknown): value is LessonBlock =>
  isRecord(value) && typeof value['kind'] === 'string'

export const carriedBlockOf = (value: unknown): LessonBlock | null =>
  isCarriedBlock(value) ? value : null

export const carriedStyleOf = (value: unknown): BlockStyle | null =>
  isRecord(value) ? sanitiseStyle(value) : null

export function inStyle(block: LessonBlock, style: BlockStyle | null): LessonBlock {
  if (style) return { ...block, style }
  const { style: _written, ...plain } = block
  return plain
}
