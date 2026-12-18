import { isRecord } from '@/shared/lib'

const bothLanguages = (value: unknown) =>
  typeof value === 'string' ? { en: value, ru: value } : value

export const LEARNER_COURSES_STEPS = {
  1: (saved: unknown): unknown => {
    if (!isRecord(saved) || !Array.isArray(saved['courses'])) return saved
    return {
      ...saved,
      courses: saved['courses'].map((course: unknown) =>
        isRecord(course)
          ? {
              ...course,
              title: bothLanguages(course['title']),
              line: bothLanguages(course['line']),
            }
          : course,
      ),
    }
  },
} as const
