import { describe, expect, it } from 'vitest'
import { COURSES } from '../content'
import {
  parseCourseOrder,
  parseCourseOrderDraft,
  parseCourseRecord,
  parseCourseRecordDraft,
} from './course-schema'
import { parseLesson } from '@/entities/lesson/@x/course'
import { courseRecord } from './types'

const asRow = (value: unknown): unknown => JSON.parse(JSON.stringify(value))

const text = (en: string, ru = en) => ({ en, ru })

const record = (fields: object = {}) => ({
  id: 'first-steps',
  title: text('First steps', 'Первые шаги'),
  summary: text('Begin here', 'Начните здесь'),
  ...fields,
})

describe('parseCourseRecord', () => {
  it.each(COURSES.map((course) => [course.id, asRow(courseRecord(course))] as const))(
    'reads the built-in course %s as it is written',
    (id, row) => {
      expect(parseCourseRecord(id, row)).toStrictEqual({ ok: true, value: row })
    },
  )

  it.each(
    COURSES.flatMap((course) =>
      course.lessons.map(
        (lesson) => [`${course.id}/${lesson.id}`, lesson.id, asRow(lesson)] as const,
      ),
    ),
  )('reads the built-in course lesson %s as it is written', (_, id, row) => {
    expect(parseLesson(id, row)).toStrictEqual({ ok: true, value: row })
  })

  it.each([
    ['another course', 'id', record({ id: 'scales' })],
    ['a shelf of no known kind', 'shelf', record({ shelf: 'attic' })],
    ['no weeks', 'weeks', record({ weeks: 0 })],
    ['weeks in part', 'weeks', record({ weeks: 2.5 })],
    ['an empty lesson in its list', 'lessons.1', record({ lessons: ['one', ''] })],
    [
      'an about with a block of no known kind',
      'about.0.blocks.0.kind',
      record({
        about: [{ heading: text('About', 'О курсе'), blocks: [{ kind: 'tune' }] }],
      }),
    ],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseCourseRecord('first-steps', row)).toMatchObject({ ok: false, field })
    expect(parseCourseRecordDraft('first-steps', row)).toMatchObject({ ok: false, field })
  })

  it('takes a draft with an empty summary, and refuses it for publishing', () => {
    const draft = record({ summary: text('') })
    expect(parseCourseRecordDraft('first-steps', draft)).toStrictEqual({ ok: true, value: draft })
    expect(parseCourseRecord('first-steps', draft)).toMatchObject({
      ok: false,
      field: 'summary.en',
    })
  })
})

describe('parseCourseOrder', () => {
  it('reads an order of courses', () => {
    const order = { courses: COURSES.map((course) => course.id) }
    expect(parseCourseOrder(order)).toStrictEqual({ ok: true, value: order })
  })

  it.each([
    ['courses that are not a list', 'courses', { courses: 'all' }],
    ['a course that is not an id', 'courses.0', { courses: [3] }],
    ['a field no order has', 'shelves', { courses: [], shelves: [] }],
  ])('refuses %s, naming the field', (_, field, row) => {
    expect(parseCourseOrder(row)).toMatchObject({ ok: false, field })
    expect(parseCourseOrderDraft(row)).toMatchObject({ ok: false, field })
  })
})
