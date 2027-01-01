import { isRecord, isText, renamedEach, savedInBoth, withoutFields } from '@/shared/lib'
import { renamePattern } from './ids'

export const PERSONAL_PATTERNS_STEPS = {
  1: (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { own, nextOwn, ...rest } = saved
    return {
      ...rest,
      patterns: Array.isArray(own)
        ? own.map((pattern: unknown) =>
            isRecord(pattern) ? { ...pattern, name: savedInBoth(pattern.name) } : pattern,
          )
        : own,
      nextPattern: nextOwn,
    }
  },
  2: (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { patterns, favourites } = saved
    return {
      ...saved,
      patterns: Array.isArray(patterns)
        ? patterns.map((pattern: unknown) =>
            isRecord(pattern) && isText(pattern.id)
              ? { ...pattern, id: renamePattern(pattern.id) }
              : pattern,
          )
        : patterns,
      favourites: renamedEach(favourites, renamePattern),
    }
  },
  3: withoutFields('nextPattern'),
} as const
