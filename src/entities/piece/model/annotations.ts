import { isOneOf } from '@piano/ui/lib'
import { isRecord } from '@/shared/lib'
import { DYNAMICS, type Dynamic } from '@piano/music'
import { isStaffId, type ScoreAnnotation } from '@piano/music/notation'

const isDynamic: (value: unknown) => value is Dynamic = isOneOf(DYNAMICS)
export type AnnotationKind = 'text' | 'fingering' | 'dynamic' | 'breath' | 'pause' | 'circle'

export const ANNOTATION_TEXT_MAX = 40

export function annotationOf(saved: unknown): ScoreAnnotation | null {
  if (!isRecord(saved)) return null
  const { at, staff, kind, value } = saved
  if (typeof at !== 'number' || !Number.isSafeInteger(at) || at < 0 || !isStaffId(staff))
    return null
  switch (kind) {
    case 'text':
      return typeof value === 'string' && value.trim() !== '' && value.length <= ANNOTATION_TEXT_MAX
        ? { at, staff, kind, value }
        : null
    case 'fingering':
      return value === 1 || value === 2 || value === 3 || value === 4 || value === 5
        ? { at, staff, kind, value }
        : null
    case 'dynamic':
      return isDynamic(value) ? { at, staff, kind, value } : null
    case 'breath':
    case 'pause':
    case 'circle':
      return { at, staff, kind }
    default:
      return null
  }
}

export const samePlace = (a: ScoreAnnotation, b: ScoreAnnotation): boolean =>
  a.at === b.at && a.staff === b.staff && a.kind === b.kind
