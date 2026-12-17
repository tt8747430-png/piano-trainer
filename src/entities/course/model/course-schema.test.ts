import { describe, expect, it } from 'vitest'
import SNAPSHOT_FIXTURE from '@/shared/api/content/testing/snapshot'
import {
  parseCourseOrder,
  parseCourseOrderDraft,
  parseCourseRecord,
  parseCourseRecordDraft,
} from './course-schema'
import { parseLesson } from '@/entities/lesson/@x/course'

const text = (en: string, ru = en) => ({ en, ru })

const record = (fields: object = {}) => ({
  id: 'first-steps',
  title: text('First steps', 'Первые шаги'),
  summary: text('Begin here', 'Начните здесь'),
  ...fields,
})

describe('parseCourseRecord', () => {
  const courses = SNAPSHOT_FIXTURE.filter(({ kind }) => kind === 'course')

  it.each(courses.map(({ id, body }) => [id, body] as const))(
    'reads the course row %s as it is written',
    (id, row) => {
      expect(parseCourseRecord(id, row)).toStrictEqual({ ok: true, value: row })
    },
  )

  it.each(
    SNAPSHOT_FIXTURE.flatMap(({ kind, id, body }) => {
      const [course, lesson] = id.split('/')
      return kind === 'lesson' && lesson && courses.some((each) => each.id === course)
        ? [[id, lesson, body] as const]
        : []
    }),
  )('reads the course lesson row %s as it is written', (_, id, row) => {
    expect(parseLesson(id, row)).toStrictEqual({ ok: true, value: row })
  })

  it.each([
    ['another course', 'id', record({ id: 'scales' })],
    ['a shelf of no known kind', 'shelf', record({ shelf: 'attic' })],
    ['no weeks', 'weeks', record({ weeks: 0 })],
    ['weeks in part', 'weeks', record({ weeks: 2.5 })],
    ['an empty lesson in its list', 'lessons.1', record({ lessons: ['one', ''] })],
    ['a song with no id', 'songs.0', record({ songs: [' '] })],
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
    const order = { courses: ['first-steps', 'scales'] }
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
