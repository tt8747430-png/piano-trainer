import { isRecord } from '@/shared/lib'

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
} as const
