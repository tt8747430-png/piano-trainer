import { isRecord, unchangedSave } from '@/shared/lib'

const bothLanguages = (value: unknown) =>
  typeof value === 'string' ? { en: value, ru: value } : value

export const PRACTICE_LIBRARY_STEPS = {
  1: unchangedSave,
  2: unchangedSave,
  3: (saved: unknown): unknown => {
    if (!isRecord(saved)) return saved
    const { progressions, nextOwn, ...rest } = saved
    return {
      ...rest,
      progressions: Array.isArray(progressions)
        ? progressions.map((progression: unknown) =>
            isRecord(progression)
              ? { ...progression, name: bothLanguages(progression['name']) }
              : progression,
          )
        : progressions,
      nextProgression: nextOwn,
    }
  },
} as const
