import { isRecord, withoutFields } from '@/shared/lib'
import { renamePattern } from './ids'

const bothLanguages = (value: unknown) =>
  typeof value === 'string' ? { en: value, ru: value } : value

export const PERSONAL_PATTERNS_STEPS = {
  1: (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { own, nextOwn, ...rest } = saved
    return {
      ...rest,
      patterns: Array.isArray(own)
        ? own.map((pattern: unknown) =>
            isRecord(pattern) ? { ...pattern, name: bothLanguages(pattern['name']) } : pattern,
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
            isRecord(pattern) && typeof pattern['id'] === 'string'
              ? { ...pattern, id: renamePattern(pattern['id']) }
              : pattern,
          )
        : patterns,
      favourites: Array.isArray(favourites)
        ? favourites.map((id: unknown) => (typeof id === 'string' ? renamePattern(id) : id))
        : favourites,
    }
  },
  3: withoutFields('nextPattern'),
} as const
