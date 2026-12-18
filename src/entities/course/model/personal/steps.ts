import { isRecord } from '@/shared/lib'

const bothLanguages = (value: unknown) =>
  typeof value === 'string' ? { en: value, ru: value } : value

export const PERSONAL_STEPS = {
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
  2: (saved: unknown): unknown => {
    if (!isRecord(saved) || !Array.isArray(saved['courses'])) return saved
    return {
      ...saved,
      courses: saved['courses'].map((course: unknown) => {
        if (!isRecord(course)) return course
        const { line, ...rest } = course
        return { ...rest, summary: line }
      }),
    }
  },
  3: (saved: unknown): unknown => {
    if (!isRecord(saved) || !Array.isArray(saved['courses'])) return saved
    return {
      ...saved,
      courses: saved['courses'].map((course: unknown) =>
        isRecord(course) ? { ...course, shelf: null } : course,
      ),
    }
  },
} as const
