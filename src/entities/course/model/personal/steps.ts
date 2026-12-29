import { renamePattern } from '@/entities/pattern/@x/course'
import { renameSong } from '@/entities/piece/@x/course'
import { isRecord, withoutFields } from '@/shared/lib'
import { renameCourse, renameLesson } from './ids'

type Rename = (id: string) => string

const renamedField = (
  record: Record<string, unknown>,
  field: string,
  rename: Rename,
): Record<string, unknown> => {
  const value = record[field]
  return typeof value === 'string' ? { ...record, [field]: rename(value) } : record
}

const renamedList = (list: unknown, rename: Rename): unknown =>
  Array.isArray(list)
    ? list.map((each: unknown) => (typeof each === 'string' ? rename(each) : each))
    : list

function renamedTarget(target: unknown): unknown {
  if (!isRecord(target)) return target
  if (target['opens'] === 'lesson') return renamedField(target, 'lesson', renameLesson)
  if (target['opens'] !== 'piece') return target
  return renamedField(renamedField(target, 'piece', renameSong), 'pattern', renamePattern)
}

function renamedBlock(block: unknown): unknown {
  if (!isRecord(block)) return block
  if (block['kind'] === 'pattern')
    return renamedField(renamedField(block, 'piece', renameSong), 'pattern', renamePattern)
  if (block['kind'] === 'link' && block['target'] !== undefined)
    return { ...block, target: renamedTarget(block['target']) }
  return block
}

const renamedSection = (section: unknown): unknown =>
  isRecord(section) && Array.isArray(section['blocks'])
    ? { ...section, blocks: section['blocks'].map(renamedBlock) }
    : section

function renamedLesson(lesson: unknown): unknown {
  if (!isRecord(lesson)) return lesson
  const { sections, after } = lesson
  return {
    ...renamedField(lesson, 'id', renameLesson),
    ...(Array.isArray(sections) ? { sections: sections.map(renamedSection) } : {}),
    ...(after === undefined ? {} : { after: renamedList(after, renameLesson) }),
  }
}

const renamedCourse = (course: unknown): unknown =>
  isRecord(course)
    ? {
        ...renamedField(course, 'id', renameCourse),
        ...(course['lessons'] === undefined
          ? {}
          : { lessons: renamedList(course['lessons'], renameLesson) }),
      }
    : course

function personalIdsPerKind(saved: unknown): unknown {
  if (!isRecord(saved)) return saved
  const { lessons, courses } = saved
  return {
    ...saved,
    ...(Array.isArray(lessons) ? { lessons: lessons.map(renamedLesson) } : {}),
    ...(Array.isArray(courses) ? { courses: courses.map(renamedCourse) } : {}),
  }
}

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
              line: bothLanguages(course['line'] ?? ''),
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
  4: personalIdsPerKind,
  5: withoutFields('nextLesson', 'nextCourse'),
} as const
